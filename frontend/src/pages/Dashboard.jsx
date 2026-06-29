import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PollCard from "../components/PollCard";
import { API } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`${API}/api/polls/user/my`)
      .then((res) => setPolls(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const totalVotes = polls.reduce((sum, p) => sum + p.totalVotes, 0);
  const activePolls = polls.filter((p) => new Date() < new Date(p.expiresAt)).length;

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-bold mb-1">Dashboard</h1>
          <p className="text-white/40">Hey {user?.name}, here are your polls</p>
        </div>
        <Link to="/create" className="btn-primary">+ New Poll</Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        {[
          { label: "Total Polls", value: polls.length },
          { label: "Active Polls", value: activePolls },
          { label: "Total Votes", value: totalVotes },
        ].map(({ label, value }) => (
          <div key={label} className="card text-center">
            <div className="text-3xl font-bold text-brand-500 font-mono">{value}</div>
            <div className="text-white/40 text-sm mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* My Polls */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="card animate-pulse h-40" />
          ))}
        </div>
      ) : polls.length === 0 ? (
        <div className="text-center py-20 text-white/20">
          <p className="text-4xl mb-3">📊</p>
          <p>You haven't created any polls yet.</p>
          <Link to="/create" className="text-brand-500 hover:underline text-sm mt-2 inline-block">
            Create your first poll →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {polls.map((poll) => (
            <PollCard key={poll._id} poll={poll} />
          ))}
        </div>
      )}
    </div>
  );
}
