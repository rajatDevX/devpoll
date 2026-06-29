import { useState, useEffect } from "react";
import axios from "axios";
import PollCard from "../components/PollCard";
import { API } from "../context/AuthContext";
import { Link } from "react-router-dom";

export default function Home() {
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`${API}/api/polls`)
      .then((res) => setPolls(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      {/* Hero */}
      <div className="text-center mb-14">
        <div className="inline-flex items-center gap-2 bg-brand-500/10 border border-brand-500/20 rounded-full px-4 py-1.5 text-brand-500 text-sm font-mono mb-6">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          Live Voting
        </div>
        <h1 className="text-5xl font-bold tracking-tight mb-4">
          Developer Opinions,{" "}
          <span className="text-brand-500">Real-time.</span>
        </h1>
        <p className="text-white/40 text-lg max-w-md mx-auto mb-8">
          Create polls. Share with devs. Watch votes roll in live — no refresh needed.
        </p>
        <Link to="/create" className="btn-primary text-base px-8 py-3">
          Create a Poll →
        </Link>
      </div>

      {/* Polls Grid */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-white/70">Recent Polls</h2>
          <span className="text-sm text-white/30 font-mono">{polls.length} active</span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="h-5 bg-white/5 rounded mb-4 w-3/4" />
                <div className="space-y-2">
                  {[...Array(3)].map((_, j) => (
                    <div key={j} className="h-3 bg-white/5 rounded" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : polls.length === 0 ? (
          <div className="text-center py-20 text-white/20">
            <p className="text-4xl mb-3">🗳️</p>
            <p>No polls yet. Be the first to create one!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {polls.map((poll) => (
              <PollCard key={poll._id} poll={poll} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
