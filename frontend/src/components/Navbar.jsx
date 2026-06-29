import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="border-b border-white/5 bg-dark-800/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-brand-500 font-mono text-xl font-bold">{"</>"}</span>
          <span className="font-bold text-lg tracking-tight">DevPoll</span>
        </Link>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link to="/create" className="btn-primary text-sm">
                + New Poll
              </Link>
              <Link to="/dashboard" className="btn-ghost text-sm">
                Dashboard
              </Link>
              <button onClick={handleLogout} className="text-white/40 hover:text-white text-sm transition-colors">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost text-sm">Login</Link>
              <Link to="/register" className="btn-primary text-sm">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
