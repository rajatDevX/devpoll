import { Link } from "react-router-dom";

export default function PollCard({ poll }) {
  const timeLeft = () => {
    const diff = new Date(poll.expiresAt) - new Date();
    if (diff <= 0) return "Expired";
    const hours = Math.floor(diff / 1000 / 60 / 60);
    if (hours < 1) return "< 1 hr left";
    if (hours < 24) return `${hours}h left`;
    return `${Math.floor(hours / 24)}d left`;
  };

  const topOption = poll.options.reduce(
    (max, opt) => (opt.votes > max.votes ? opt : max),
    poll.options[0]
  );

  return (
    <Link to={`/poll/${poll._id}`}>
      <div className="card hover:border-white/15 hover:bg-dark-700 transition-all duration-200 cursor-pointer group">
        <div className="flex items-start justify-between gap-4 mb-4">
          <h3 className="font-semibold text-white/90 group-hover:text-white leading-snug transition-colors">
            {poll.question}
          </h3>
          <span
            className={`text-xs font-mono shrink-0 px-2.5 py-1 rounded-full ${
              timeLeft() === "Expired"
                ? "bg-red-500/10 text-red-400"
                : "bg-green-500/10 text-green-400"
            }`}
          >
            {timeLeft()}
          </span>
        </div>

        {/* Mini bar preview */}
        <div className="space-y-2 mb-4">
          {poll.options.slice(0, 3).map((opt, i) => {
            const pct = poll.totalVotes > 0 ? Math.round((opt.votes / poll.totalVotes) * 100) : 0;
            return (
              <div key={i} className="flex items-center gap-2">
                <span className="text-xs text-white/40 w-24 truncate">{opt.text}</span>
                <div className="flex-1 bg-white/5 rounded-full h-1.5">
                  <div
                    className="bg-brand-500 h-1.5 rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-xs text-white/40 w-8 text-right">{pct}%</span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-xs text-white/30">
          <span>by {poll.creator?.name}</span>
          <span>{poll.totalVotes} votes</span>
        </div>

        {poll.tags?.length > 0 && (
          <div className="flex gap-1.5 mt-3 flex-wrap">
            {poll.tags.map((tag) => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
