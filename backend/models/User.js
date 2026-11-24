// backend/models/User.js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const savedAddressSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 60 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    house: { type: String, required: true, trim: true, maxlength: 150 },
    street: { type: String, required: true, trim: true, maxlength: 150 },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    state: { type: String, required: true, trim: true, maxlength: 80 },
    pincode: { type: String, required: true, trim: true, maxlength: 6 },
    instructions: { type: String, trim: true, maxlength: 300, default: "" },
  },
  { timestamps: true }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [60, "Name cannot exceed 60 characters"],
    },
    email: {
      type: String,
      required: [true, "Email address is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        "Please provide a valid email address",
      ],
      maxlength: [254, "Email address cannot exceed 254 characters"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      validate: {
        validator: (password) => typeof password === "string" && Buffer.byteLength(password, "utf8") <= 72,
        message: "Password cannot exceed 72 UTF-8 bytes",
      },
      select: false, // Never return password in queries
    },
    // Role is immutable — customers cannot escalate privileges
    role: {
      type: String,
      enum: ["customer"],
      default: "customer",
      immutable: true,
    },
    tokenVersion: {
      type: Number,
      default: 0,
      min: 0,
      select: false,
    },
    phone: {
      type: String,
      default: "",
      trim: true,
      maxlength: 20,
    },
    address: {
      street: { type: String, default: "", trim: true, maxlength: 150 },
      city: { type: String, default: "", trim: true, maxlength: 80 },
      state: { type: String, default: "", trim: true, maxlength: 80 },
      pincode: { type: String, default: "", trim: true, maxlength: 6 },
    },
    addresses: {
      type: [savedAddressSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: "users", // bizmitra.users collection
  }
);

// Hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare entered password with stored hash
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Return safe object — never includes password or internal fields
userSchema.methods.toSafeObject = function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    phone: this.phone || "",
    address: {
      street: this.address?.street || "",
      city: this.address?.city || "",
      state: this.address?.state || "",
      pincode: this.address?.pincode || "",
    },
    addresses: (this.addresses || []).map((address) => ({
      id: address._id,
      fullName: address.fullName,
      phone: address.phone,
      house: address.house,
      street: address.street,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      instructions: address.instructions || "",
    })),
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const User = mongoose.model("User", userSchema);
