// backend/controllers/userAuthController.js
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

/** Generate a signed JWT for a customer */
const generateToken = (userId, role, tokenVersion) => {
  return jwt.sign(
    { id: userId, role: role || "customer", tokenVersion },
    process.env.JWT_SECRET,
    { algorithm: "HS256", expiresIn: "7d" }
  );
};

const isValidEmail = (email) =>
  typeof email === "string"
  && email.length <= 254
  && /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim());

const isValidPassword = (password) =>
  typeof password === "string" && Buffer.byteLength(password, "utf8") <= 72;

const isValidPasswordInput = (password) =>
  typeof password === "string" && Buffer.byteLength(password, "utf8") <= 1024;
const isValidLoginPassword = (password) =>
  typeof password === "string" && Buffer.byteLength(password, "utf8") <= 1024;

/** Secure cookie options */
const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "strict" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };
};

/**
 * @route  POST /api/user/register
 * @desc   Register a new customer account
 * @access Public
 */
export const registerUser = async (req, res) => {
  try {
    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid account details.",
      });
    }
    const { name, email, password } = body;

    if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 60) {
      return res.status(400).json({
        success: false,
        message: "Full name must be between 2 and 60 characters.",
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "A valid email address is required.",
      });
    }

    if (!isValidPassword(password) || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be 8 or more characters and no more than 72 UTF-8 bytes.",
      });
    }

    // Check for duplicate email
    const existingUser = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists. Please sign in.",
      });
    }

    // Create user (password is hashed by pre-save hook in User.js)
    const user = new User({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: "customer",
    });

    await user.save();

    const token = generateToken(user._id, user.role, user.tokenVersion);
    res.cookie("bizmitra_customer_token", token, getCookieOptions());

    return res.status(201).json({
      success: true,
      message: "Account created successfully. Welcome to BizMitra!",
      user: user.toSafeObject(),
      token,
    });
  } catch (error) {
    // Mongoose duplicate key
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists. Please sign in.",
      });
    }
    console.error("[Customer Registration Error]:", error);
    return res.status(500).json({ success: false, message: "Registration failed." });
  }
};

/**
 * @route  POST /api/user/login
 * @desc   Authenticate an existing customer
 * @access Public
 */
export const loginUser = async (req, res) => {
  try {
    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid sign-in details.",
      });
    }
    const { email, password } = body;

    if (!isValidEmail(email) || !isValidLoginPassword(password) || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address and password.",
      });
    }

    // Fetch user including password for comparison
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password +tokenVersion");

    // Generic message prevents email enumeration
    const invalidMsg = "Incorrect email or password. Please try again.";

    if (!user) {
      return res.status(401).json({ success: false, message: invalidMsg });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: invalidMsg });
    }

    const token = generateToken(user._id, user.role, user.tokenVersion);
    res.cookie("bizmitra_customer_token", token, getCookieOptions());

    return res.status(200).json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      user: user.toSafeObject(),
      token,
    });
  } catch (error) {
    console.error("[Customer Login Error]:", error);
    return res.status(500).json({ success: false, message: "Sign-in failed." });
  }
};

/**
 * @route  POST /api/user/logout
 * @desc   Invalidate customer tokens and clear the session cookie
 * @access Private (protectCustomer)
 */
export const logoutUser = async (req, res) => {
  try {
    await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
    res.clearCookie("bizmitra_customer_token", getCookieOptions());
    return res.status(200).json({
      success: true,
      message: "Signed out successfully.",
    });
  } catch (error) {
    console.error("[Customer Logout Error]:", error);
    return res.status(500).json({ success: false, message: "Sign out failed." });
  }
};

/**
 * @route  GET /api/user/me
 * @desc   Return the authenticated customer's profile
 * @access Private (protectCustomer)
 */
export const getMyProfile = async (req, res) => {
  // req.user attached by protectCustomer middleware
  return res.status(200).json({
    success: true,
    user: req.user.toSafeObject(),
  });
};

/**
 * @route  PUT /api/user/profile
 * @desc   Update the authenticated customer's profile (name, phone, address)
 * @access Private (protectCustomer)
 */
export const updateProfile = async (req, res) => {
  try {
    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid profile details.",
      });
    }

    // Identity strictly derived from authenticated token via req.user._id
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Customer account not found.",
      });
    }

    const { name, phone, address } = body;

    // Validate name if provided
    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 60) {
        return res.status(400).json({
          success: false,
          message: "Name must be between 2 and 60 characters.",
        });
      }
      user.name = name.trim();
    }

    if (phone !== undefined) {
      if (
        typeof phone !== "string"
        || phone.trim().length > 20
        || (phone.trim() && !/^(?:\+91[-\s]?)?[6-9]\d{9}$/.test(phone.trim()))
      ) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid phone number or leave the field empty.",
        });
      }
      user.phone = phone.trim();
    }

    if (address !== undefined) {
      if (!address || typeof address !== "object" || Array.isArray(address)) {
        return res.status(400).json({ success: false, message: "Address details must be an object." });
      }
      const limits = { street: 150, city: 80, state: 80, pincode: 6 };
      const addressUpdates = {};
      for (const [field, maxLength] of Object.entries(limits)) {
        if (address[field] === undefined) continue;
        if (typeof address[field] !== "string" || address[field].trim().length > maxLength) {
          return res.status(400).json({
            success: false,
            message: `Address ${field} must be a string of at most ${maxLength} characters.`,
          });
        }
        addressUpdates[field] = address[field].trim();
      }
      if (addressUpdates.pincode && !/^\d{6}$/.test(addressUpdates.pincode)) {
        return res.status(400).json({ success: false, message: "PIN code must contain exactly 6 digits." });
      }
      for (const [field, value] of Object.entries(addressUpdates)) {
        user.address[field] = value;
      }
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: user.toSafeObject(),
    });
  } catch (error) {
    console.error("[Customer Profile Update Error]:", error);
    return res.status(500).json({ success: false, message: "Failed to update profile." });
  }
};

/**
 * @route  PUT /api/user/change-password
 * @desc   Change password for the authenticated customer
 * @access Private (protectCustomer)
 */
export const changePassword = async (req, res) => {
  try {
    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid password details.",
      });
    }
    const { currentPassword, newPassword } = body;

    if (
      !isValidPasswordInput(currentPassword)
      || !isValidPassword(newPassword)
      || !currentPassword
      || !newPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide a current password and a new password of at most 72 UTF-8 bytes.",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters long.",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from your current password.",
      });
    }

    // Strictly fetch the user using authenticated session ID, selecting password
    const user = await User.findById(req.user._id).select("+password +tokenVersion");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Customer account not found.",
      });
    }

    // Verify current password
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Incorrect current password. Please try again.",
      });
    }

    // Update password (pre-save hook will hash with bcrypt 12 salt rounds)
    user.password = newPassword;
    await user.save();
    const updatedUser = await User.findByIdAndUpdate(
      user._id,
      { $inc: { tokenVersion: 1 } },
      { returnDocument: "after" }
    ).select("+tokenVersion");
    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "Customer account not found.",
      });
    }

    const token = generateToken(
      updatedUser._id,
      updatedUser.role,
      updatedUser.tokenVersion ?? 0
    );
    res.cookie("bizmitra_customer_token", token, getCookieOptions());

    return res.status(200).json({
      success: true,
      message: "Password changed successfully.",
      token,
    });
  } catch (error) {
    console.error("[Customer Password Change Error]:", error);
    return res.status(500).json({ success: false, message: "Failed to change password." });
  }
};
