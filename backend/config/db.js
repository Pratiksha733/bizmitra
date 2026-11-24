// backend/config/db.js
import mongoose from "mongoose";

/**
 * Reusable MongoDB Atlas connection manager.
 * Connects to the 'bizmitra' database using the MONGO_URI environment variable.
 */
export const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri || uri.includes("YOUR_USERNAME") || uri.includes("YOUR_PASSWORD")) {
    throw new Error(
      "Missing or invalid MONGO_URI in backend/.env. Please paste your MongoDB Atlas connection string."
    );
  }

  try {
    const conn = await mongoose.connect(uri, {
      dbName: "bizmitra",
      serverSelectionTimeoutMS: 10000, // 10s timeout
    });

    console.log(`[MongoDB Atlas] Connected successfully to host: ${conn.connection.host}`);
    console.log(`[MongoDB Atlas] Database: ${conn.connection.name}`);

    // Monitor connection events
    mongoose.connection.on("error", (err) => {
      console.error(`[MongoDB Atlas Error]: ${err.message}`);
    });

    mongoose.connection.on("disconnected", () => {
      console.warn("[MongoDB Atlas] Connection disconnected.");
    });

    return conn;
  } catch (error) {
    console.error(`[MongoDB Atlas Connection Failed]: ${error.message}`);
    throw error;
  }
};
