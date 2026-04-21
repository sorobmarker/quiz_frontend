import { Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";

const features = [
  "Role-based dashboards for players and administrators",
  "Timed 10-question rounds with autosave and auto-submit",
  "Performance tracking, history, and leaderboard visibility",
  "Admin tooling for analytics, users, categories, and question editing"
];

const Home = () => {
  const { user, dashboardRoute } = useAuth();

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="panel overflow-hidden p-8 sm:p-10">
        <div className="max-w-2xl space-y-6">
          <span className="badge bg-accent-100 text-accent-600 dark:bg-accent-500/15 dark:text-accent-400">
            Professional quiz command center
          </span>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            A role-based quiz platform built for players, admins, and steady growth.
          </h1>
          <p className="max-w-xl text-lg leading-8 text-slate-600 dark:text-slate-300">
            Players get a focused dashboard for progress tracking, while admins get a clean control panel for
            analytics, question management, and quiz operations.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to={user ? dashboardRoute : "/register"} className="btn-primary">
              {user ? "Open Dashboard" : "Create Account"}
            </Link>
            <Link to="/leaderboard" className="btn-secondary">
              View Leaderboard
            </Link>
          </div>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {features.map((feature) => (
            <div
              key={feature}
              className="rounded-3xl border border-slate-200/70 bg-white/70 p-5 text-sm text-slate-700 transition hover:-translate-y-0.5 hover:shadow-card dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300"
            >
              {feature}
            </div>
          ))}
        </div>
      </section>

      <aside className="space-y-6">
        <div className="panel p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">What you get</p>
          <div className="mt-5 space-y-4">
            {[
              "Player dashboard with score history, trend view, and quick actions.",
              "Admin dashboard with analytics cards, user oversight, and content tools.",
              "Protected routing that redirects by role after login or registration.",
              "Reusable API-driven UI with responsive layouts for desktop and mobile."
            ].map((item, index) => (
              <div key={item} className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-100 font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                  {index + 1}
                </div>
                <p className="pt-2 text-sm text-slate-600 dark:text-slate-300">{item}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="panel bg-gradient-to-br from-brand-700 to-brand-900 text-white">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-100">Admin ready</p>
          <h2 className="mt-3 text-2xl font-bold">Manage the quiz catalog without leaving the app.</h2>
          <p className="mt-3 text-sm leading-7 text-brand-100">
            Create questions, review results, search users, and track platform performance from one responsive console.
          </p>
        </div>
      </aside>
    </div>
  );
};

export default Home;
