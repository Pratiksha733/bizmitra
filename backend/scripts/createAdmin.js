// backend/scripts/createAdmin.js
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import readline from "readline";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { Admin } from "../models/Admin.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load backend/.env
dotenv.config({ path: path.join(__dirname, "../.env") });

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const askQuestion = (query) =>
  new Promise((resolve) => rl.question(query, resolve));

async function runCliAdminCreation() {
  console.log("\n==========================================");
  console.log("   BizMitra Single-Admin Initialization   ");
  console.log("==========================================\n");

  try {
    console.log("[1/3] Connecting to MongoDB Atlas...");
    await connectDB();

    console.log("[2/3] Checking existing administrative records in 'bizmitra.admins'...");
    const existingCount = await Admin.countDocuments();

    if (existingCount > 0) {
      const existing = await Admin.findOne();
      console.error(
        `\n[ERROR] An administrator account already exists (${existing.email}).`
      );
      console.error(
        "BizMitra strictly allows only ONE administrator. Setup is permanently disabled.\n"
      );
      process.exit(1);
    }

    console.log("[3/3] No administrator found. Proceeding with initial setup.\n");

    let name = process.argv[2];
    let email = process.argv[3];
    let password = process.argv[4];

    if (!name) {
      name = await askQuestion("Enter Admin Full Name: ");
    }
    if (!email) {
      email = await askQuestion("Enter Admin Email Address: ");
    }
    if (!password) {
      password = await askQuestion("Enter Secure Admin Password (min 8 chars): ");
    }

    if (!name || name.trim().length < 2) {
      throw new Error("Name must be at least 2 characters.");
    }
    if (!email || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
      throw new Error("Invalid email format.");
    }
    if (!password || password.length < 8) {
      throw new Error("Password must be at least 8 characters long.");
    }

    const admin = new Admin({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: "admin",
      adminSlot: "primary_admin",
    });

    await admin.save();

    console.log("\n==========================================");
    console.log("SUCCESS! Single Admin successfully created in MongoDB Atlas.");
    console.log(`Name:  ${admin.name}`);
    console.log(`Email: ${admin.email}`);
    console.log(`Role:  ${admin.role}`);
    console.log("Password: [SECURELY HASHED WITH BCRYPTJS]");
    console.log("==========================================\n");
  } catch (error) {
    console.error(`\n[Setup Failed]: ${error.message}\n`);
  } finally {
    rl.close();
    await mongoose.disconnect();
    process.exit(0);
  }
}

runCliAdminCreation();
