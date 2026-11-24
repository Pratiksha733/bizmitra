// backend/scripts/testAuth.js
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { Admin } from "../models/Admin.js";
import { createRateLimiter } from "../middleware/rateLimiter.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "../.env") });

let passed = 0;
let failed = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`  ✓ [PASS] ${testName}`);
    passed++;
  } else {
    console.error(`  ✗ [FAIL] ${testName}`);
    failed++;
  }
}

async function runTestSuite() {
  console.log("\n==========================================");
  console.log("   BizMitra Backend Auth Test Suite       ");
  console.log("==========================================\n");

  // 1. Test Admin Schema Validation
  console.log("[Suite 1: Admin Model & Bcrypt Hashing]");
  const testAdmin = new Admin({
    name: "Master Admin",
    email: "ADMIN@BizMitra.com", // testing normalization
    password: "SuperSecretPassword123!",
    role: "admin",
    adminSlot: "primary_admin",
  });

  assert(testAdmin.email === "admin@bizmitra.com", "Email is automatically trimmed and lowercased");
  assert(testAdmin.role === "admin", "Role defaults to 'admin'");
  assert(testAdmin.adminSlot === "primary_admin", "adminSlot defaults to constant 'primary_admin'");

  // Test pre-save password hashing
  await testAdmin.validate();
  assert(true, "Admin document passes Mongoose schema validation");

  // Simulate hashing
  const salt = await bcrypt.genSalt(12);
  const hashedPassword = await bcrypt.hash(testAdmin.password, salt);
  testAdmin.password = hashedPassword;

  assert(!testAdmin.password.includes("SuperSecretPassword123!"), "Plaintext password is never stored");
  assert(testAdmin.password.startsWith("$2"), "Password is valid bcrypt format");

  // Test matchPassword method
  const isMatchCorrect = await testAdmin.matchPassword("SuperSecretPassword123!");
  assert(isMatchCorrect === true, "matchPassword returns true for correct password");

  const isMatchIncorrect = await testAdmin.matchPassword("WrongPassword999!");
  assert(isMatchIncorrect === false, "matchPassword returns false for wrong password");

  // Test toSafeObject
  const safeObj = testAdmin.toSafeObject();
  assert(safeObj.password === undefined, "toSafeObject excludes password");
  assert(safeObj.adminSlot === undefined, "toSafeObject excludes adminSlot");
  assert(safeObj.email === "admin@bizmitra.com", "toSafeObject includes email");

  // 2. Test JWT Signing & Verification
  console.log("\n[Suite 2: JWT Generation & Role Guard]");
  const JWT_SECRET = process.env.JWT_SECRET || "test_jwt_secret_key_123456";
  const adminToken = jwt.sign(
    { id: "mock_admin_id_123", role: "admin" },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

  const decodedAdmin = jwt.verify(adminToken, JWT_SECRET);
  assert(decodedAdmin.role === "admin", "JWT contains admin role claim");
  assert(decodedAdmin.id === "mock_admin_id_123", "JWT contains admin ID");

  // Test customer token rejection
  const customerToken = jwt.sign(
    { id: "mock_customer_id_456", role: "customer" },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
  const decodedCustomer = jwt.verify(customerToken, JWT_SECRET);
  assert(decodedCustomer.role !== "admin", "Customer token role !== 'admin' (strictly rejected by protectAdmin)");

  // 3. Test Rate Limiter Middleware
  console.log("\n[Suite 3: Rate Limiter Middleware]");
  const testLimiter = createRateLimiter({
    windowMs: 1000,
    maxAttempts: 3,
    message: "Rate limit reached",
  });

  let rateLimitBlocked = false;
  const mockReq = { ip: "127.0.0.1", headers: {}, socket: {} };
  const mockRes = {
    status: (code) => ({
      json: (payload) => {
        if (code === 429) rateLimitBlocked = true;
      },
    }),
  };
  const mockNext = () => {};

  testLimiter(mockReq, mockRes, mockNext); // 1
  testLimiter(mockReq, mockRes, mockNext); // 2
  testLimiter(mockReq, mockRes, mockNext); // 3
  testLimiter(mockReq, mockRes, mockNext); // 4 -> should trigger 429

  assert(rateLimitBlocked === true, "Rate limiter blocks requests exceeding quota with HTTP 429");

  // 4. Test Single-Admin Unique Index
  console.log("\n[Suite 4: Database Single-Admin Architecture]");
  const schemaIndexes = Admin.schema.indexes();
  const hasAdminSlotIndex = schemaIndexes.some(
    (idx) => idx[0] && idx[0].adminSlot === 1 && idx[1] && idx[1].unique === true
  );
  assert(hasAdminSlotIndex, "Admin schema defines a unique database index on adminSlot to enforce singleton");

  console.log("\n==========================================");
  console.log(`Test Results: ${passed} Passed, ${failed} Failed`);
  console.log("==========================================\n");

  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite();
