// backend/models/Admin.js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Admin name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [60, "Name cannot exceed 60 characters"],
    },
    email: {
      type: String,
      required: [true, "Admin email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        "Please provide a valid email address",
      ],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false, // Security: Never return password in queries by default
    },
    role: {
      type: String,
      enum: ["admin"],
      default: "admin",
      immutable: true, // Cannot be changed to any other role
    },
    tokenVersion: {
      type: Number,
      default: 0,
      min: 0,
      select: false,
    },
    // Single-Admin Enforcement: Unique index on a constant field ensures MongoDB physically rejects any 2nd admin
    adminSlot: {
      type: String,
      default: "primary_admin",
      unique: true,
      immutable: true,
      select: false,
    },
  },
  {
    timestamps: true,
    collection: "admins", // Explicitly use bizmitra.admins collection
  }
);

// Pre-save hook to hash password with bcryptjs before saving
adminSchema.pre("save", async function () {
  // If password was not modified, continue
  if (!this.isModified("password")) {
    return;
  }

  // Generate strong salt (12 rounds) and hash
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

// Instance method to compare entered password with hashed password
adminSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Transform to remove sensitive internal fields when converting to JSON
adminSchema.methods.toSafeObject = function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const Admin = mongoose.model("Admin", adminSchema);
