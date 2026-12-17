// backend/controllers/adminAuthController.js
import { createHash, timingSafeEqual } from "crypto";
import jwt from "jsonwebtoken";
import { Admin } from "../models/Admin.js";

/**
 * Generate a signed JWT token for an authenticated Admin.
 * @param {string} adminId
 * @param {string} role
 */
const generateToken = (adminId, role, tokenVersion) => {
  return jwt.sign(
    {
      id: adminId,
      role: role || "admin",
      tokenVersion,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d", // Session valid for 7 days
    }
  );
};

/**
 * Configure standard secure cookie options for admin JWT.
 */
const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === "production";
  return {
    httpOnly: true, // Prevents client-side script access (mitigating XSS)
    secure: isProduction, // HTTPS only in production
    sameSite: isProduction ? "strict" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
  };
};

/**
 * @route   GET /api/admin/setup-status
 * @desc    Check whether the single admin account is already set up or if initial setup is required.
 * @access  Public
 */
export const checkSetupStatus = async (req, res) => {
  try {
    const adminCount = await Admin.countDocuments();
    const setupRequired = adminCount === 0;

    return res.status(200).json({
      success: true,
      setupRequired,
      message: setupRequired
        ? "No administrator configured. Initial single-admin setup is required."
        : "Administrator account is already initialized. Public setup is disabled.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to query setup status: " + error.message,
    });
  }
};

/**
 * @route   POST /api/admin/setup
 * @desc    One-time initial admin setup. Permanently locked once the first admin is created.
 * @access  Protected by ADMIN_SETUP_SECRET
 */
export const setupAdmin = async (req, res) => {
  try {
    const { name, email, password, setupSecret } = req.body;

    // 1. Single-Admin Check: If any admin already exists, strictly block the request
    const existingCount = await Admin.countDocuments();
    if (existingCount > 0) {
      return res.status(403).json({
        success: false,
        message: "Forbidden. Initial admin account is already configured. Setup is permanently closed.",
      });
    }

    // 2. Setup Secret Verification
    const configuredSecret = process.env.ADMIN_SETUP_SECRET;
    if (!configuredSecret || setupSecret !== configuredSecret) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Invalid or missing Admin Setup Secret.",
      });
    }

    // 3. Input Validation
    if (!name || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Admin name must be at least 2 characters long.",
      });
    }

    if (!email || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "A valid email address is required.",
      });
    }

    if (!password || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long.",
      });
    }

    // 4. Create the single permanent admin record
    const admin = new Admin({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: "admin",
      adminSlot: "primary_admin", // Guarantees database-level singleton
    });

    await admin.save();

    // 5. Generate secure JWT token
    const token = generateToken(admin._id, admin.role, admin.tokenVersion);

    // 6. Set HttpOnly cookie
    res.cookie("bizmitra_admin_token", token, getCookieOptions());

    return res.status(201).json({
      success: true,
      message: "Permanent administrator successfully established.",
      admin: admin.toSafeObject(),
      token,
    });
  } catch (error) {
    // Catch duplicate key error in case of simultaneous requests
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An admin account is already registered. Only one admin is permitted.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error during admin setup: " + error.message,
    });
  }
};

/**
 * @route   POST /api/admin/login
 * @desc    Authenticate the single admin and establish a secure session
 * @access  Public (Protected by Rate Limiter)
 */
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide both admin email and password.",
      });
    }

    // Query admin explicitly requesting password field for verification
    const admin = await Admin.findOne({ email: email.trim().toLowerCase() })
      .select("+password +tokenVersion");

    // Generic error message for security (prevent email enumeration)
    const invalidCredentialsMessage = "Invalid administrative credentials.";

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: invalidCredentialsMessage,
      });
    }

    // Verify password with bcryptjs
    const isMatch = await admin.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: invalidCredentialsMessage,
      });
    }

    // Verify administrative role
    if (admin.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden. Account is not authorized for administrative access.",
      });
    }

    // Generate JWT token
    const token = generateToken(admin._id, admin.role, admin.tokenVersion);

    // Set HttpOnly cookie
    res.cookie("bizmitra_admin_token", token, getCookieOptions());

    return res.status(200).json({
      success: true,
      message: "Admin authenticated successfully.",
      admin: admin.toSafeObject(),
      token,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error during admin login: " + error.message,
    });
  }
};

/**
 * @route   POST /api/admin/recover
 * @desc    Reset credentials for the existing single admin account
 * @access  Public (Protected by ADMIN_RECOVERY_SECRET and Rate Limiter)
 */
export const recoverAdmin = async (req, res) => {
  const { email, password, confirmPassword, recoverySecret } = req.body || {};
  const configuredSecret = process.env.ADMIN_RECOVERY_SECRET;

  if (!configuredSecret || Buffer.byteLength(configuredSecret, "utf8") < 32) {
    return res.status(503).json({
      success: false,
      message: "Admin account recovery is not configured with a sufficiently long secret.",
    });
  }

  if (typeof recoverySecret !== "string") {
    return res.status(401).json({
      success: false,
      message: "Invalid recovery authorization.",
    });
  }

  const suppliedDigest = createHash("sha256").update(recoverySecret).digest();
  const configuredDigest = createHash("sha256").update(configuredSecret).digest();
  if (!timingSafeEqual(suppliedDigest, configuredDigest)) {
    return res.status(401).json({
      success: false,
      message: "Invalid recovery authorization.",
    });
  }

  if (
    typeof email !== "string"
    || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim())
  ) {
    return res.status(400).json({
      success: false,
      message: "A valid email address is required.",
    });
  }

  if (typeof password !== "string" || password.length < 8) {
    return res.status(400).json({
      success: false,
      message: "Password must be at least 8 characters long.",
    });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "Passwords do not match.",
    });
  }

  try {
    const adminCount = await Admin.countDocuments();
    if (adminCount !== 1) {
      return res.status(adminCount === 0 ? 404 : 409).json({
        success: false,
        message: adminCount === 0
          ? "No existing admin account was found."
          : "Recovery is unavailable because more than one admin account exists.",
      });
    }

    const admin = await Admin.findOne().select("+tokenVersion");
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "No existing admin account was found.",
      });
    }

    admin.email = email.trim().toLowerCase();
    admin.password = password;
    admin.tokenVersion = (admin.tokenVersion || 0) + 1;
    await admin.save();

    res.clearCookie("bizmitra_admin_token", getCookieOptions());
    return res.status(200).json({
      success: true,
      message: "Admin credentials updated. Sign in with your new email and password.",
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "The provided email address is already in use.",
      });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address and password.",
      });
    }
    return res.status(500).json({
      success: false,
      message: "Admin credential recovery failed.",
    });
  }
};

/**
 * @route   POST /api/admin/logout
 * @desc    Clear admin session cookie
 * @access  Public
 */
export const logoutAdmin = async (req, res) => {
  try {
    await Admin.updateOne({ _id: req.admin._id }, { $inc: { tokenVersion: 1 } });
    res.clearCookie("bizmitra_admin_token", getCookieOptions());
    return res.status(200).json({
      success: true,
      message: "Admin logged out successfully.",
    });
  } catch (error) {
    console.error("[Admin Logout Error]:", error);
    return res.status(500).json({
      success: false,
      message: "Admin logout failed.",
    });
  }
};

/**
 * @route   GET /api/admin/me
 * @desc    Retrieve the current authenticated admin's profile
 * @access  Private (Admin Only)
 */
export const getAdminProfile = async (req, res) => {
  // req.admin was already verified and attached by protectAdmin middleware
  return res.status(200).json({
    success: true,
    admin: req.admin.toSafeObject(),
  });
};
