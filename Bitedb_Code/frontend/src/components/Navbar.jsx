import { Link, NavLink, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? "text-herb" : "text-ink-soft hover:text-ink"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-stone/30 bg-paper/85 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/" className="font-logo text-2xl text-rasp">
          BiteDB
        </Link>

        <div className="flex items-center gap-5">
          <NavLink to="/" className={linkClass} end>
            Home
          </NavLink>

          {user && (
            <NavLink to="/my-recipes" className={linkClass}>
              My Recipes
            </NavLink>
          )}

          {user ? (
            <div className="flex items-center gap-3">
              <span className="hidden text-sm text-ink-soft sm:inline">
                {user.username}
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone/40 px-3 py-1.5 text-sm font-medium text-ink-soft transition hover:bg-sage-tint hover:text-ink"
              >
                <LogOut size={15} /> Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <NavLink to="/login" className={linkClass}>
                Login
              </NavLink>
              <Link
                to="/register"
                className="rounded-lg bg-rasp px-4 py-1.5 text-sm font-semibold text-cream shadow-sm transition hover:bg-rasp-deep active:translate-y-px"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
