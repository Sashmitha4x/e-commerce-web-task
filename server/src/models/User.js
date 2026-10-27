import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, minlength: 6, select: false },
    role: {
      type: String,
      enum: ["customer", "admin"],
      default: "customer",
    },
    status: {
      type: String,
      enum: ["Active", "Suspended"],
      default: "Active",
    },
    phone: { type: String, default: "", trim: true },
    streetAddress: { type: String, default: "", trim: true },
    city: { type: String, default: "", trim: true },
    postalCountry: { type: String, default: "", trim: true },
    currency: {
      type: String,
      enum: ["USD", "LKR", "EUR", "GBP"],
      default: "USD",
    },
    smsAlerts: { type: Boolean, default: true },
    flashDropAlerts: { type: Boolean, default: true },
    passkeySync: { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model("User", userSchema);