import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import { Admin } from "../models/Admin.js";
import { loginAdmin, recoverAdmin } from "../controllers/adminAuthController.js";

const originalCountDocuments = Admin.countDocuments;
const originalFindOne = Admin.findOne;
const originalRecoverySecret = process.env.ADMIN_RECOVERY_SECRET;
const originalJwtSecret = process.env.JWT_SECRET;
const recoverySecret = "test-only-admin-recovery-secret-value";
process.env.ADMIN_RECOVERY_SECRET = recoverySecret;
process.env.JWT_SECRET = "test-only-jwt-secret-with-at-least-32-bytes";

const admin = {
  _id: "507f1f77bcf86cd799439011",
  email: "old-admin@example.com",
  password: await bcrypt.hash("OldPassword123!", 12),
  role: "admin",
  tokenVersion: 4,
  async save() {
    this.password = await bcrypt.hash(this.password, 12);
  },
  async matchPassword(password) {
    return bcrypt.compare(password, this.password);
  },
  toSafeObject() {
    return { id: this._id, email: this.email, role: this.role };
  },
};

const makeResponse = () => ({
  statusCode: 200,
  body: null,
  clearedCookie: false,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
  clearCookie() {
    this.clearedCookie = true;
    return this;
  },
  cookie() {},
});

const recover = (secret) => {
  const res = makeResponse();
  return recoverAdmin({
    body: {
      email: " New-Admin@Example.com ",
      password: "NewPassword123!",
      confirmPassword: "NewPassword123!",
      recoverySecret: secret,
    },
  }, res).then(() => res);
};

try {
  let findCount = 0;
  Admin.countDocuments = async () => 1;
  Admin.findOne = () => {
    findCount += 1;
    return { select: async () => admin };
  };

  const invalidRecovery = await recover("incorrect-secret");
  assert.equal(invalidRecovery.statusCode, 401);
  assert.equal(findCount, 0, "Invalid recovery secret must not access the admin record");
  console.log("PASS: incorrect recovery secret is rejected");

  const successfulRecovery = await recover(recoverySecret);
  assert.equal(successfulRecovery.statusCode, 200);
  assert.equal(admin.email, "new-admin@example.com");
  assert.equal(admin.tokenVersion, 5);
  assert.equal(findCount, 1, "Recovery updates the one existing admin record");
  assert.equal(successfulRecovery.clearedCookie, true);
  assert.equal(await bcrypt.compare("NewPassword123!", admin.password), true);
  assert.equal("password" in successfulRecovery.body, false);
  assert.equal("recoverySecret" in successfulRecovery.body, false);
  console.log("PASS: correct recovery updates the existing admin and hashes the new password");

  Admin.findOne = (query) => ({
    select: async () => query.email === admin.email ? admin : null,
  });
  const login = async (email, password) => {
    const res = makeResponse();
    await loginAdmin({ body: { email, password } }, res);
    return res;
  };

  assert.equal((await login("new-admin@example.com", "NewPassword123!")).statusCode, 200);
  assert.equal((await login("wrong@example.com", "NewPassword123!")).statusCode, 401);
  assert.equal((await login("new-admin@example.com", "WrongPassword123!")).statusCode, 401);
  console.log("PASS: updated credentials log in; incorrect email and password fail");
} finally {
  Admin.countDocuments = originalCountDocuments;
  Admin.findOne = originalFindOne;
  if (originalRecoverySecret === undefined) {
    delete process.env.ADMIN_RECOVERY_SECRET;
  } else {
    process.env.ADMIN_RECOVERY_SECRET = originalRecoverySecret;
  }
  if (originalJwtSecret === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = originalJwtSecret;
  }
}
