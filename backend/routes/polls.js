const express = require("express");
const Poll = require("../models/Poll");
const { protect } = require("../middleware/auth");

const router = express.Router();

// GET /api/polls — all polls (latest first)
router.get("/", async (req, res) => {
  try {
    const polls = await Poll.find()
      .populate("creator", "name email")
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(polls);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/polls/:id — single poll
router.get("/:id", async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id).populate("creator", "name email");
    if (!poll) return res.status(404).json({ message: "Poll not found" });
    res.json(poll);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/polls — create poll (auth required)
router.post("/", protect, async (req, res) => {
  try {
    const { question, options, tags, expiresIn } = req.body;

    if (!question || !options || options.length < 2)
      return res.status(400).json({ message: "Question and at least 2 options required" });

    const expiresAt = expiresIn
      ? new Date(Date.now() + expiresIn * 60 * 60 * 1000)
      : new Date(Date.now() + 24 * 60 * 60 * 1000);

    const poll = await Poll.create({
      question,
      options: options.map((text) => ({ text })),
      creator: req.user._id,
      tags: tags || [],
      expiresAt,
    });

    const populated = await poll.populate("creator", "name email");
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// DELETE /api/polls/:id — delete own poll
router.delete("/:id", protect, async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) return res.status(404).json({ message: "Poll not found" });

    if (poll.creator.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });

    await poll.deleteOne();
    res.json({ message: "Poll deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/polls/user/my — my polls
router.get("/user/my", protect, async (req, res) => {
  try {
    const polls = await Poll.find({ creator: req.user._id })
      .populate("creator", "name email")
      .sort({ createdAt: -1 });
    res.json(polls);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
