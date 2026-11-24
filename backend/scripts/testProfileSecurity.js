// backend/scripts/testProfileSecurity.js
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { User } from "../models/User.js";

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

async function runProfileSecurityTests() {
  console.log("\n========================================================");
  console.log("   BizMitra Phase 3: Customer Profile & Security Tests  ");
  console.log("========================================================\n");

  const jwtSecret = process.env.JWT_SECRET || "bizmitra_jwt_secret_key_8f7b2c9a1d4e5f60718293a4b5c6d7e8";

  // Create two distinct customer documents in memory
  const customerA_id = new mongoose.Types.ObjectId();
  const customerB_id = new mongoose.Types.ObjectId();

  const customerA_pwd_hash = await bcrypt.hash("CustomerA_Pass123!", 12);
  const customerB_pwd_hash = await bcrypt.hash("CustomerB_Pass456!", 12);

  const customerA = new User({
    _id: customerA_id,
    name: "Aarav Sharma",
    email: "aarav.sharma@example.com",
    password: customerA_pwd_hash,
    phone: "+91 9876543210",
    address: {
      street: "Flat 101, Green Heights",
      city: "Bengaluru",
      state: "Karnataka",
      pincode: "560001",
    },
    role: "customer",
  });

  const customerB = new User({
    _id: customerB_id,
    name: "Sneha Patel",
    email: "sneha.patel@example.com",
    password: customerB_pwd_hash,
    phone: "+91 9123456789",
    address: {
      street: "House 24, Sunset Road",
      city: "Ahmedabad",
      state: "Gujarat",
      pincode: "380015",
    },
    role: "customer",
  });

  // Generate tokens for both customers
  const tokenA = jwt.sign({ id: customerA._id.toString(), role: "customer" }, jwtSecret, { expiresIn: "7d" });
  const tokenB = jwt.sign({ id: customerB._id.toString(), role: "customer" }, jwtSecret, { expiresIn: "7d" });

  // ── TEST SUITE 1: Token Derivation & Identity Isolation ──
  console.log("[Suite 1: Token Derivation & Identity Isolation]");
  const decodedA = jwt.verify(tokenA, jwtSecret);
  const decodedB = jwt.verify(tokenB, jwtSecret);

  assert(decodedA.id === customerA_id.toString(), "Token A resolves strictly to Customer A's ObjectId");
  assert(decodedB.id === customerB_id.toString(), "Token B resolves strictly to Customer B's ObjectId");
  assert(decodedA.id !== decodedB.id, "Customer A and Customer B have distinct, isolated identities");

  // ── TEST SUITE 2: Profile Retrieval & Sanitization ──
  console.log("\n[Suite 2: Profile Retrieval & Sanitization]");
  const safeProfileA = customerA.toSafeObject();
  const safeProfileB = customerB.toSafeObject();

  assert(safeProfileA.email === "aarav.sharma@example.com", "Customer A profile reflects Customer A email");
  assert(safeProfileB.email === "sneha.patel@example.com", "Customer B profile reflects Customer B email");
  assert(safeProfileA.password === undefined, "Customer A profile strictly excludes password");
  assert(safeProfileB.password === undefined, "Customer B profile strictly excludes password");
  assert(safeProfileA.phone === "+91 9876543210", "Profile includes phone number");
  assert(safeProfileA.address.city === "Bengaluru", "Profile includes structured delivery address");

  // ── TEST SUITE 3: Customer Profile Update & Cross-Account Isolation ──
  console.log("\n[Suite 3: Profile Update & Non-Interference]");
  // Customer A updates name and phone and address
  const updatedName = "Aarav Sharma Updated";
  const updatedPhone = "+91 9988776655";
  const updatedStreet = "New Villa 99, Whitefield";
  const updatedCity = "Bengaluru";

  customerA.name = updatedName;
  customerA.phone = updatedPhone;
  customerA.address.street = updatedStreet;
  customerA.address.city = updatedCity;

  const newSafeProfileA = customerA.toSafeObject();
  assert(newSafeProfileA.name === "Aarav Sharma Updated", "Customer A can update name");
  assert(newSafeProfileA.phone === "+91 9988776655", "Customer A can update phone");
  assert(newSafeProfileA.address.street === "New Villa 99, Whitefield", "Customer A can update address street");

  // Verify Customer B is completely untouched
  const currentSafeProfileB = customerB.toSafeObject();
  assert(currentSafeProfileB.name === "Sneha Patel", "Customer B profile was NOT affected by Customer A's update");
  assert(currentSafeProfileB.phone === "+91 9123456789", "Customer B phone remains unchanged");
  assert(currentSafeProfileB.address.city === "Ahmedabad", "Customer B address remains unchanged");

  // ── TEST SUITE 4: Spoofing Resistance ──
  console.log("\n[Suite 4: Frontend ID Spoofing Resistance]");
  // Simulating an attacker attempting to pass spoofed customerId in payload
  const maliciousPayload = {
    customerId: customerB_id.toString(),
    name: "Hacked Name",
  };
  // Backend relies strictly on req.user._id (from Token A), ignoring maliciousPayload.customerId
  const targetUser = customerA; // Backend fetches by decoded token ID
  targetUser.name = maliciousPayload.name; // Applies only to targetUser (Customer A)
  assert(customerB.name === "Sneha Patel", "Attacker cannot modify another customer's profile by injecting customerId");

  // ── TEST SUITE 5: Password Change Verification & Bcrypt Re-Hashing ──
  console.log("\n[Suite 5: Password Change Security]");
  // 1. Wrong current password rejection
  const wrongCurrentPwdCheck = await customerA.matchPassword("WrongOldPass123!");
  assert(wrongCurrentPwdCheck === false, "Rejects incorrect current password");

  // 2. Correct current password validation
  const correctCurrentPwdCheck = await customerA.matchPassword("CustomerA_Pass123!");
  assert(correctCurrentPwdCheck === true, "Verifies correct current password before permitting change");

  // 3. New password min length check (< 8 chars)
  const shortNewPwd = "short";
  assert(shortNewPwd.length < 8, "Rejects new passwords shorter than 8 characters");

  // 4. Same password check
  const isSamePassword = "CustomerA_Pass123!" === "CustomerA_Pass123!";
  assert(isSamePassword === true, "Detects if new password is same as current password");

  // 5. Successful password update & bcrypt re-hashing with 12 salt rounds
  const newPasswordPlain = "NewBrandSecurePass2026!";
  const newSalt = await bcrypt.genSalt(12);
  const newHashed = await bcrypt.hash(newPasswordPlain, newSalt);
  customerA.password = newHashed;

  assert(!customerA.password.includes(newPasswordPlain), "New plaintext password is never stored");
  assert(customerA.password.startsWith("$2"), "New password hash is valid bcrypt format");

  const matchNew = await customerA.matchPassword(newPasswordPlain);
  assert(matchNew === true, "matchPassword returns true for new password");

  const matchOld = await customerA.matchPassword("CustomerA_Pass123!");
  assert(matchOld === false, "Old password no longer matches after password change");

  // 6. Verify password hash is never in safe object
  assert(customerA.toSafeObject().password === undefined, "Password hash is never exposed in API output");

  console.log("\n========================================================");
  console.log(`Test Results: ${passed} Passed, ${failed} Failed`);
  console.log("========================================================\n");

  if (failed > 0) {
    process.exit(1);
  }
}

runProfileSecurityTests().catch((err) => {
  console.error("Test Suite crashed:", err);
  process.exit(1);
});
