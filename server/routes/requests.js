const express = require("express");
const ExchangeRequest = require("../models/ExchangeRequest");
const Notification = require("../models/Notification");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

const notify = (user, content, type = "request") =>
  Notification.create({ user, content, type, link: "/requests" }).catch(() => {});

// Send a request
router.post("/", auth, async (req, res) => {
  try {
    const { receiver, offeredSkill, requestedSkill, message, proposedSchedule } = req.body;
    if (!receiver || !offeredSkill || !requestedSkill) {
      return res.status(400).json({ message: "Receiver, offered skill and requested skill are required" });
    }
    if (receiver === req.userId) {
      return res.status(400).json({ message: "You cannot send a request to yourself" });
    }
    const request = await ExchangeRequest.create({
      sender: req.userId,
      receiver,
      offeredSkill,
      requestedSkill,
      message,
      proposedSchedule,
    });

    const me = await User.findById(req.userId).select("name");
    await notify(receiver, `${me?.name || "Someone"} sent you a request: ${offeredSkill} for ${requestedSkill}`);

    res.status(201).json(request);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// All my requests (sent and received)
router.get("/", auth, async (req, res) => {
  const requests = await ExchangeRequest.find({
    $or: [{ sender: req.userId }, { receiver: req.userId }],
  })
    .populate("sender", "name university")
    .populate("receiver", "name university")
    .sort({ updatedAt: -1 });
  res.json(requests);
});

// Change status
router.put("/:id/status", auth, async (req, res) => {
  try {
    const { status } = req.body;
    const r = await ExchangeRequest.findById(req.params.id);
    if (!r) return res.status(404).json({ message: "Request not found" });

    const isSender = r.sender.toString() === req.userId;
    const isReceiver = r.receiver.toString() === req.userId;
    if (!isSender && !isReceiver) {
      return res.status(403).json({ message: "Not allowed" });
    }

    const other = isSender ? r.receiver : r.sender;
    const me = await User.findById(req.userId).select("name");
    const myName = me?.name || "Someone";

    if (status === "accepted" || status === "declined") {
      if (!isReceiver || r.status !== "pending") {
        return res.status(400).json({ message: "Only the receiver can accept or decline a pending request" });
      }
      r.status = status;
      await notify(other, `${myName} ${status} your request (${r.requestedSkill})`);
    } else if (status === "in_progress") {
      if (r.status !== "accepted") {
        return res.status(400).json({ message: "Request must be accepted first" });
      }
      r.status = "in_progress";
      await notify(other, `${myName} started the sessions for ${r.requestedSkill}`);
    } else if (status === "completed") {
      if (r.status !== "in_progress") {
        return res.status(400).json({ message: "Request must be in progress first" });
      }
      if (!r.completedBy.map(String).includes(req.userId)) {
        r.completedBy.push(req.userId);
      }
      if (r.completedBy.length === 2) {
        r.status = "completed";
        await notify(r.sender, `Exchange completed: ${r.offeredSkill} for ${r.requestedSkill} 🏆`);
        await notify(r.receiver, `Exchange completed: ${r.offeredSkill} for ${r.requestedSkill} 🏆`);
      } else {
        await notify(other, `${myName} marked the exchange as completed. Please confirm.`);
      }
    } else if (status === "cancelled") {
      if (["completed", "declined", "cancelled"].includes(r.status)) {
        return res.status(400).json({ message: "Cannot cancel now" });
      }
      r.status = "cancelled";
      await notify(other, `${myName} cancelled the request (${r.requestedSkill})`);
    } else {
      return res.status(400).json({ message: "Invalid status" });
    }

    await r.save();
    res.json(r);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;

// Receiver counter-proposes (new schedule and/or different skill)
router.put("/:id/counter", auth, async (req, res) => {
  try {
    const r = await ExchangeRequest.findById(req.params.id);
    if (!r) return res.status(404).json({ message: "Request not found" });
    if (r.receiver.toString() !== req.userId) {
      return res.status(403).json({ message: "Only the receiver can counter-propose" });
    }
    if (r.status !== "pending") {
      return res.status(400).json({ message: "Only pending requests can be countered" });
    }

    const { offeredSkill, requestedSkill, proposedSchedule, message } = req.body;
    if (offeredSkill) r.offeredSkill = offeredSkill;
    if (requestedSkill) r.requestedSkill = requestedSkill;
    if (proposedSchedule !== undefined) r.proposedSchedule = proposedSchedule;
    if (message) r.message = message;

    // Roles swap: the original sender now has to respond
    const oldSender = r.sender;
    r.sender = r.receiver;
    r.receiver = oldSender;

    await r.save();

    const me = await User.findById(req.userId).select("name");
    await notify(r.receiver, `${me?.name || "Someone"} sent a counter-proposal. Please review it.`);

    res.json(r);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});