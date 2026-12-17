// backend/server.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import adminAuthRoutes from "./routes/adminAuthRoutes.js";
import userAuthRoutes from "./routes/userAuthRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import checkoutRoutes from "./routes/checkoutRoutes.js";

// Load environment variables from backend/.env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Parse allowed frontend origins from FRONTEND_URL (or legacy CLIENT_URLS / CLIENT_URL)
const rawFrontendOrigins = [
  process.env.FRONTEND_URL,
  process.env.CLIENT_URLS,
  process.env.CLIENT_URL,
]
  .filter(Boolean)
  .join(",");

const configuredOrigins = rawFrontendOrigins
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

// Always allow http://localhost:5173 for local dev, plus any configured frontend origins
const ALLOWED_ORIGINS = Array.from(
  new Set(["http://localhost:5173", ...configuredOrigins])
);

const isAllowedClientOrigin = (origin) => {
  // Allow requests with no origin (e.g. mobile apps, curl, server-to-server)
  if (!origin) return true;

  const normalizedOrigin = origin.trim().replace(/\/+$/, "");
  if (ALLOWED_ORIGINS.includes(normalizedOrigin) || ALLOWED_ORIGINS.includes("*")) {
    return true;
  }

  // In local/development mode, allow any localhost port
  if (process.env.NODE_ENV !== "production") {
    try {
      const url = new URL(origin);
      return (
        url.protocol === "http:" &&
        ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
      );
    } catch {
      return false;
    }
  }

  return false;
};

// 1. CORS Configuration
app.use(
  cors({
    origin: (origin, callback) => callback(null, isAllowedClientOrigin(origin)),
    credentials: true, // Allow cookies and authorization headers
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// 2. Body Parsing & Cookie Parsing
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(cookieParser());

// 3. Health & Diagnostic Check Endpoint
app.get("/api/health", (req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbStateMap = {
    0: "Disconnected",
    1: "Connected",
    2: "Connecting",
    3: "Disconnecting",
  };

  const connected = dbState === 1;
  return res.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "degraded",
    service: "BizMitra E-Commerce Backend",
    timestamp: new Date().toISOString(),
    database: {
      status: dbStateMap[dbState] || "Unknown",
      connected,
      host: mongoose.connection.host || null,
      dbName: mongoose.connection.name || null,
    },
  });
});

// 4. Mount API Routes
app.use("/api/admin", adminAuthRoutes);
app.use("/api/user", userAuthRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/checkout", checkoutRoutes);

// 5. 404 Fallback Handler for unknown API routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
  });
});

// 6. Global Error Handling Middleware
app.use((err, req, res, _next) => {
  console.error(`[Server Error]:`, err);

  const errorStatus = Number(err.status || err.statusCode);
  const statusCode = Number.isInteger(errorStatus) && errorStatus >= 400 && errorStatus <= 599
    ? errorStatus
    : res.statusCode === 200
      ? 500
      : res.statusCode;
  const message = err.type === "entity.parse.failed"
    ? "Request body contains invalid JSON."
    : err.type === "entity.too.large"
      ? "Request body is too large."
      : statusCode >= 500 && process.env.NODE_ENV === "production"
        ? "Internal Server Error"
        : err.message || "Internal Server Error";
  return res.status(statusCode).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
  });
});

// 7. Initialize Database Connection before starting Server
const startServer = async () => {
  try {
    console.log("[BizMitra] Initializing server...");
    if (typeof process.env.JWT_SECRET !== "string"
      || Buffer.byteLength(process.env.JWT_SECRET, "utf8") < 32) {
      throw new Error("JWT_SECRET must be configured with at least 32 random bytes.");
    }
    await connectDB();

    app.listen(PORT, () => {
      console.log(`\n==========================================`);
      console.log(`🚀 BizMitra Backend Server Running`);
      console.log(`📡 URL: http://localhost:${PORT}`);
      console.log(`🌐 Allowed Origins: ${ALLOWED_ORIGINS.join(", ")}`);
      console.log(`🗄️ Database: MongoDB Atlas (bizmitra)`);
      console.log(`==========================================\n`);
    });
  } catch (error) {
    console.error("\n==========================================");
    console.error("❌ CRITICAL: Backend failed to start.");
    console.error(`Reason: ${error.message}`);
    console.error("The server will not accept API requests without a working MongoDB Atlas connection.");
    console.error("Please verify MONGODB_URI in the backend environment.");
    console.error("==========================================\n");
    process.exit(1);
  }
};

startServer();
