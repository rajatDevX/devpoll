const mongoose = require("mongoose");

const optionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  votes: { type: Number, default: 0 },
});

const pollSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    options: [optionSchema],
    creator: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    voters: [{ type: String }], // stores userId or IP to prevent double voting
    tags: [{ type: String }],
    expiresAt: { type: Date, default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) }, // 24 hrs default
    totalVotes: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Poll", pollSchema);
