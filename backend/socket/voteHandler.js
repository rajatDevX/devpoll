const Poll = require("../models/Poll");

const handleVote = async (io, socket, data) => {
  try {
    const { pollId, optionIndex, userId } = data;

    const poll = await Poll.findById(pollId);
    if (!poll) return socket.emit("vote_error", { message: "Poll not found" });

    // Check if poll expired
    if (new Date() > poll.expiresAt)
      return socket.emit("vote_error", { message: "Poll has expired" });

    // Prevent double voting
    const voterId = userId || socket.id;
    if (poll.voters.includes(voterId))
      return socket.emit("vote_error", { message: "You already voted!" });

    // Check valid option
    if (optionIndex < 0 || optionIndex >= poll.options.length)
      return socket.emit("vote_error", { message: "Invalid option" });

    // Update vote count
    poll.options[optionIndex].votes += 1;
    poll.totalVotes += 1;
    poll.voters.push(voterId);
    await poll.save();

    // Emit updated results to all users in this poll room
    io.to(pollId).emit("vote_update", {
      pollId,
      options: poll.options,
      totalVotes: poll.totalVotes,
    });

    socket.emit("vote_success", { message: "Vote recorded!" });
  } catch (error) {
    socket.emit("vote_error", { message: "Something went wrong" });
  }
};

module.exports = { handleVote };
