const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    university: { type: String, default: "" },
    department: { type: String, default: "" },
    bio: { type: String, default: "" },
    avatar: { type: String, default: "" },
    rating: { type: Number, default: 0 },
    role: { type: String, enum: ["student", "admin"], default: "student" },
    suspended: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);