const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    receiver: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    offeredSkill: { type: String, required: true },
    requestedSkill: { type: String, required: true },
    message: { type: String, default: "" },
    proposedSchedule: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "accepted", "declined", "in_progress", "completed", "cancelled"],
      default: "pending",
    },
    completedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("ExchangeRequest", requestSchema);