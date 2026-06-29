import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../hooks/useSocket";
import { API } from "../context/AuthContext";

export default function PollDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const socket = useSocket();
  const navigate = useNavigate();

  const [poll, setPoll] = useState(null);
  const [loading, setLoading] = useState(true);
  const [voted, setVoted] = useState(false);
  const [voting, setVoting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    axios
      .get(`${API}/api/polls/${id}`)
      .then((res) => {
        setPoll(res.data);
        const voterId = user?._id || localStorage.getItem("voter_id") || socket.id;
        if (res.data.voters.includes(voterId)) setVoted(true);
      })
      .catch(() => toast.error("Poll not found"))
      .finally(() => setLoading(false));

    socket.emit("join_poll", id);

    socket.on("vote_update", (data) => {
      if (data.pollId === id) {
        setPoll((prev) => ({
          ...prev,
          options: data.options,
          totalVotes: data.totalVotes,
        }));
      }
    });

    socket.on("vote_error", (data) => {
      toast.error(data.message);
      setVoting(false);
    });

    socket.on("vote_success", () => {
      setVoted(true);
      setVoting(false);
      toast.success("Vote recorded! 🗳️");
    });

    return () => {
      socket.off("vote_update");
      socket.off("vote_error");
      socket.off("vote_success");
    };
  }, [id]);

  const handleVote = (optionIndex) => {
    if (voted || voting) return;
    setVoting(true);

    let voterId = user?._id;
    if (!voterId) {
      voterId = localStorage.getItem("voter_id");
      if (!voterId) {
        voterId = `anon_${Date.now()}`;
        localStorage.setItem("voter_id", voterId);
      }
    }

    socket.emit("vote", { pollId: id, optionIndex, userId: voterId });
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = async () => {
    if (!confirm("Delete this poll?")) return;
    try {
      await axios.delete(`${API}/api/polls/${id}`);
      toast.success("Poll deleted");
      navigate("/");
    } catch {
      toast.error("Could not delete");
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="card animate-pulse space-y-4">
          <div className="h-7 bg-white/5 rounded w-3/4" />
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-12 bg-white/5 rounded" />
          ))}
        </div>
      </div>
    );
  }

  if (!poll) return null;

  const chartData = poll.options.map((opt) => ({
    name: opt.text.length > 18 ? opt.text.slice(0, 18) + "…" : opt.text,
    votes: opt.votes,
    pct: poll.totalVotes > 0 ? Math.round((opt.votes / poll.totalVotes) * 100) : 0,
  }));

  const expired = new Date() > new Date(poll.expiresAt);
  const isCreator = user && poll.creator?._id === user._id;

  const COLORS = ["#6366f1", "#8b5cf6", "#a855f7", "#ec4899", "#f43f5e", "#f97316"];

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold leading-snug mb-2">{poll.question}</h1>
          <div className="flex items-center gap-3 text-sm text-white/30">
            <span>by {poll.creator?.name}</span>
            <span>·</span>
            <span>{poll.totalVotes} votes</span>
            <span>·</span>
            <span className={expired ? "text-red-400" : "text-green-400"}>
              {expired ? "Expired" : `Expires ${new Date(poll.expiresAt).toLocaleDateString()}`}
            </span>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <button onClick={copyLink} className="btn-ghost text-sm">
            {copied ? "Copied! ✓" : "Share"}
          </button>
          {isCreator && (
            <button onClick={handleDelete} className="text-red-400/60 hover:text-red-400 text-sm transition-colors px-3">
              Delete
            </button>
          )}
        </div>
      </div>

      {/* Vote Options */}
      {!voted && !expired ? (
        <div className="card mb-6">
          <p className="text-white/40 text-sm mb-4">Click to vote</p>
          <div className="space-y-2.5">
            {poll.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => handleVote(i)}
                disabled={voting}
                className="w-full text-left px-5 py-3.5 rounded-xl border border-white/10 hover:border-brand-500 hover:bg-brand-500/5 transition-all duration-200 font-medium disabled:opacity-50"
              >
                {opt.text}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="card mb-6">
          <div className="flex items-center gap-2 text-sm text-white/30 mb-5">
            {voted && <span className="text-green-400">✓ You voted</span>}
            {expired && <span className="text-red-400">Poll closed</span>}
          </div>

          {/* Results */}
          <div className="space-y-3 mb-8">
            {poll.options.map((opt, i) => {
              const pct = poll.totalVotes > 0 ? Math.round((opt.votes / poll.totalVotes) * 100) : 0;
              const isTop = opt.votes === Math.max(...poll.options.map((o) => o.votes));
              return (
                <div key={i}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className={isTop ? "text-white font-medium" : "text-white/60"}>
                      {opt.text}
                    </span>
                    <span className="text-white/40 font-mono">{pct}%</span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-2.5">
                    <div
                      className="h-2.5 rounded-full transition-all duration-700"
                      style={{
                        width: `${pct}%`,
                        background: isTop ? "#6366f1" : "#374151",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bar Chart */}
          <div className="mt-6">
            <p className="text-xs text-white/30 mb-4 font-mono uppercase tracking-wider">Vote Distribution</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <XAxis dataKey="name" tick={{ fill: "#ffffff40", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#ffffff40", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }}
                  labelStyle={{ color: "#fff" }}
                  itemStyle={{ color: "#6366f1" }}
                />
                <Bar dataKey="votes" radius={[6, 6, 0, 0]}>
                  {chartData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Tags */}
      {poll.tags?.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {poll.tags.map((tag) => (
            <span key={tag} className="tag">{tag}</span>
          ))}
        </div>
      )}

      {/* Live indicator */}
      <div className="mt-8 flex items-center gap-2 text-xs text-white/20">
        <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
        Live updates via WebSocket
      </div>
    </div>
  );
}
