const express = require("express");
const Skill = require("../models/Skill");
const auth = require("../middleware/auth");

const router = express.Router();

// Add a skill (login needed)
router.post("/", auth, async (req, res) => {
  try {
    const { name, category, level, type, description } = req.body;
    if (!name || !category || !level || !type) {
      return res.status(400).json({ message: "Name, category, level and type are required" });
    }
    const skill = await Skill.create({
      name, category, level, type, description,
      owner: req.userId,
    });
    res.status(201).json(skill);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Get my own skills (login needed)
router.get("/mine", auth, async (req, res) => {
  const skills = await Skill.find({ owner: req.userId }).sort({ createdAt: -1 });
  res.json(skills);
});

// Search all skills (login needed)
// Example: /api/skills?search=java&category=Programming&level=expert&type=teach
router.get("/", auth, async (req, res) => {
  try {
    const { search, category, level, type } = req.query;
    const filter = { owner: { $ne: req.userId } }; // hide my own skills

    if (search) {
      const safe = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.name = { $regex: safe, $options: "i" };
    }
    if (category) filter.category = category;
    if (level) filter.level = level;
    if (type) filter.type = type;

    const skills = await Skill.find(filter)
      .populate("owner", "name university department rating")
      .sort({ createdAt: -1 });
    res.json(skills);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Edit my skill
router.put("/:id", auth, async (req, res) => {
  try {
    const skill = await Skill.findOne({ _id: req.params.id, owner: req.userId });
    if (!skill) return res.status(404).json({ message: "Skill not found" });

    const { name, category, level, type, description } = req.body;
    if (name) skill.name = name;
    if (category) skill.category = category;
    if (level) skill.level = level;
    if (type) skill.type = type;
    if (description !== undefined) skill.description = description;

    await skill.save();
    res.json(skill);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete my skill
router.delete("/:id", auth, async (req, res) => {
  try {
    const skill = await Skill.findOneAndDelete({ _id: req.params.id, owner: req.userId });
    if (!skill) return res.status(404).json({ message: "Skill not found" });
    res.json({ message: "Skill deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;