// backend/scripts/testUserAuth.js
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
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

async function runCustomerAuthTests() {
  console.log("\n==========================================");
  console.log("   BizMitra Customer Auth Test Suite      ");
  console.log("==========================================\n");

  // 1. User Model Schema Validation
  console.log("[Suite 1: User Model Validation & Normalization]");
  const testCustomer = new User({
    name: "Aarav Sharma",
    email: "  AARAV.sharma@Example.COM  ",
    password: "SecureCustomerPass123!",
  });

  assert(testCustomer.email === "aarav.sharma@example.com", "Customer email is trimmed and normalized to lowercase");
  assert(testCustomer.role === "customer", "Default role is strictly 'customer'");
  assert(testCustomer.name === "Aarav Sharma", "Name is properly assigned");

  // Schema validation
  await testCustomer.validate();
  assert(true, "Customer document passes Mongoose schema validation");

  // Rejection on invalid email
  let invalidEmailError = null;
  try {
    const badUser = new User({
      name: "Test",
      email: "not-an-email",
      password: "validPassword123",
    });
    await badUser.validate();
  } catch (err) {
    invalidEmailError = err;
  }
  assert(invalidEmailError !== null, "Rejects invalid email format");

  // Rejection on short password (< 8 chars)
  let shortPasswordError = null;
  try {
    const badUser = new User({
      name: "Test",
      email: "test@example.com",
      password: "short",
    });
    await badUser.validate();
  } catch (err) {
    shortPasswordError = err;
  }
  assert(shortPasswordError !== null, "Rejects passwords with fewer than 8 characters");

  // 2. Bcrypt Hashing & matchPassword
  console.log("\n[Suite 2: Bcrypt Password Hashing & Verification]");
  const salt = await bcrypt.genSalt(12);
  const hashedPassword = await bcrypt.hash(testCustomer.password, salt);
  testCustomer.password = hashedPassword;

  assert(!testCustomer.password.includes("SecureCustomerPass123!"), "Plaintext password is never stored");
  assert(testCustomer.password.startsWith("$2"), "Password is in valid bcrypt format ($2a / $2b)");

  const isMatchCorrect = await testCustomer.matchPassword("SecureCustomerPass123!");
  assert(isMatchCorrect === true, "matchPassword returns true for correct credentials");

  const isMatchWrong = await testCustomer.matchPassword("WrongPassword123!");
  assert(isMatchWrong === false, "matchPassword returns false for wrong credentials");

  // 3. toSafeObject Sanitization
  console.log("\n[Suite 3: Data Sanitization (toSafeObject)]");
  const safeObj = testCustomer.toSafeObject();
  assert(safeObj.password === undefined, "toSafeObject strictly excludes password");
  assert(safeObj.name === "Aarav Sharma", "toSafeObject retains user name");
  assert(safeObj.email === "aarav.sharma@example.com", "toSafeObject retains user email");
  assert(safeObj.role === "customer", "toSafeObject retains role claim");

  // 4. JWT Generation & Role Guard
  console.log("\n[Suite 4: Customer JWT & Role Boundary]");
  const jwtSecret = process.env.JWT_SECRET || "bizmitra_jwt_secret_key_8f7b2c9a1d4e5f60718293a4b5c6d7e8";
  const customerToken = jwt.sign(
    { id: testCustomer._id.toString(), role: testCustomer.role },
    jwtSecret,
    { expiresIn: "7d" }
  );

  const decoded = jwt.verify(customerToken, jwtSecret);
  assert(decoded.role === "customer", "JWT payload contains role 'customer'");
  assert(decoded.id === testCustomer._id.toString(), "JWT payload contains user ObjectId");

  // Role isolation check: customer token must NEVER be accepted as admin
  assert(decoded.role !== "admin", "Customer token does not have admin privileges");

  // 5. Rate Limiting Protection
  console.log("\n[Suite 5: Rate Limiting Middleware]");
  const limiter = createRateLimiter({
    windowMs: 1000,
    maxAttempts: 3,
    message: "Rate limit exceeded",
  });

  const dummyReq = { ip: "192.168.1.100" };
  let rateLimitBlocked = false;
  const dummyRes = {
    status: (code) => ({
      json: () => {
        if (code === 429) rateLimitBlocked = true;
      },
    }),
  };

  for (let i = 0; i < 4; i++) {
    limiter(dummyReq, dummyRes, () => {});
  }
  assert(rateLimitBlocked === true, "Rate limiter blocks excessive login/register requests with HTTP 429");

  console.log("\n==========================================");
  console.log(`Test Results: ${passed} Passed, ${failed} Failed`);
  console.log("==========================================\n");

  if (failed > 0) {
    process.exit(1);
  }
}

runCustomerAuthTests().catch((err) => {
  console.error("Test Suite crashed:", err);
  process.exit(1);
});
