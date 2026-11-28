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
const configuredClientOrigins = process.env.CLIENT_URLS || process.env.CLIENT_URL;
const CLIENT_ORIGINS = (
  configuredClientOrigins
  || (process.env.NODE_ENV === "production" ? "" : "http://localhost:5173")
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const isAllowedClientOrigin = (origin) => {
  if (!origin || CLIENT_ORIGINS.includes(origin)) return true;
  if (process.env.NODE_ENV === "production") return false;

  try {
    const url = new URL(origin);
    return url.protocol === "http:"
      && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  } catch {
    return false;
  }
};

// 1. CORS Configuration
app.use(
  cors({
    origin: (origin, callback) => callback(null, isAllowedClientOrigin(origin)),
    credentials: true, // Allow cookies and authorization headers
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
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

  return res.status(200).json({
    status: "ok",
    service: "BizMitra E-Commerce Backend",
    timestamp: new Date().toISOString(),
    database: {
      status: dbStateMap[dbState] || "Unknown",
      connected: dbState === 1,
      cluster: "Cluster0",
      dbName: mongoose.connection.name || "bizmitra",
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

  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  return res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
  });
});

// 7. Initialize Database Connection before starting Server
const startServer = async () => {
  try {
    console.log("[BizMitra] Initializing server...");
    await connectDB();

    app.listen(PORT, () => {
      console.log(`\n==========================================`);
      console.log(`🚀 BizMitra Backend Server Running`);
      console.log(`📡 URL: http://localhost:${PORT}`);
      console.log(`🌐 Allowed Clients: ${CLIENT_ORIGINS.join(", ") || "none configured"}`);
      console.log(`🗄️ Database: MongoDB Atlas (bizmitra)`);
      console.log(`==========================================\n`);
    });
  } catch (error) {
    console.error("\n==========================================");
    console.error("❌ CRITICAL: Backend failed to start.");
    console.error(`Reason: ${error.message}`);
    console.error("The server will not accept API requests without a working MongoDB Atlas connection.");
    console.error("Please verify MONGO_URI in backend/.env.");
    console.error("==========================================\n");
    process.exit(1);
  }
};

startServer();
