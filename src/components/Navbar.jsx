import { Link, NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";

const navLinkClass = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm font-medium transition ${
    isActive
      ? "bg-brand-600 text-white"
      : "text-slate-600 hover:bg-white/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
  }`;

const Navbar = () => {
  const { user, logout, dashboardRoute } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/40 bg-slate-100/70 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 text-lg font-bold text-white">
            Q
          </div>
          <div>
            <p className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">Quiz Master</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Play, learn, and climb the board</p>
          </div>
        </Link>

        <div className="hidden items-center gap-2 md:flex">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/quiz" className={navLinkClass}>
            Quiz
          </NavLink>
          <NavLink to="/leaderboard" className={navLinkClass}>
            Leaderboard
          </NavLink>
          {user && (
            <NavLink to={dashboardRoute} className={navLinkClass}>
              {user.role === "admin" ? "Admin" : "Dashboard"}
            </NavLink>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="btn-secondary px-4 py-2"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? "Light" : "Dark"}
          </button>

          {user ? (
            <>
              <div className="hidden rounded-full bg-white/70 px-4 py-2 text-sm font-medium text-slate-700 dark:bg-slate-900 dark:text-slate-200 sm:block">
                {user.name}
              </div>
              <button type="button" onClick={handleLogout} className="btn-primary px-4 py-2">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary px-4 py-2">
                Login
              </Link>
              <Link to="/register" className="btn-primary px-4 py-2">
                Join Free
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
