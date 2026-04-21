import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

import LoadingSpinner from "../components/LoadingSpinner.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../services/api.js";

const UserDashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [recentQuizzes, setRecentQuizzes] = useState([]);
  const [scores, setScores] = useState([]);
  const [scoreTrend, setScoreTrend] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const [{ data: profileData }, { data: scoresData }] = await Promise.all([
          api.get("/user/profile"),
          api.get("/user/scores")
        ]);

        setProfile(profileData.profile);
        setStats(profileData.stats);
        setRecentQuizzes(profileData.recentQuizzes);
        setScoreTrend(profileData.scoreTrend);
        setScores(scoresData.scores);
      } catch (loadError) {
        setError(loadError.response?.data?.message || "Failed to load your dashboard");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="panel">
        <LoadingSpinner label="Loading your dashboard..." />
      </div>
    );
  }

  if (error) {
    return <div className="panel text-sm text-rose-600 dark:text-rose-300">{error}</div>;
  }

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-[2rem] border border-white/60 bg-gradient-to-br from-brand-900 via-brand-800 to-slate-900 p-8 text-white shadow-card">
        <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <span className="badge bg-white/10 text-white">User dashboard</span>
            <h1 className="mt-4 text-4xl font-bold tracking-tight">Welcome back, {profile?.name || user?.name}.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-200">
              Track your quiz journey, review recent performance, and jump straight into your next challenge from one place.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/quiz" className="btn-primary bg-accent-500 hover:bg-accent-600">
                Start Quiz
              </Link>
              <Link to="/leaderboard" className="btn-secondary border-white/20 text-white hover:bg-white/10 hover:text-white">
                View Leaderboard
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <div className="rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur">
              <p className="text-sm text-slate-200">Average accuracy</p>
              <p className="mt-2 text-3xl font-bold">{stats?.averageScore || 0}%</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur">
              <p className="text-sm text-slate-200">Quizzes completed</p>
              <p className="mt-2 text-3xl font-bold">{stats?.quizzesTaken || 0}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Best score", value: stats?.bestScore || 0 },
          { label: "Correct answers", value: stats?.totalCorrect || 0 },
          { label: "Questions answered", value: stats?.totalQuestions || 0 },
          { label: "Account role", value: profile?.role || "user" }
        ].map((item) => (
          <div key={item.label} className="panel p-6">
            <p className="text-sm text-slate-500 dark:text-slate-400">{item.label}</p>
            <p className="mt-3 text-3xl font-bold capitalize text-slate-900 dark:text-white">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-8 xl:grid-cols-[0.95fr_1.05fr]">
        <section className="panel p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Profile</p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">Player snapshot</h2>
            </div>
            <div className="rounded-2xl bg-brand-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
              Active
            </div>
          </div>

          <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-accent-400 to-brand-500 text-2xl font-bold text-white">
                {(profile?.name || user?.name || "Q").slice(0, 1).toUpperCase()}
              </div>
              <div>
                <p className="text-xl font-semibold text-slate-900 dark:text-white">{profile?.name || user?.name}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{profile?.email || user?.email}</p>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {[
              "Personalized progress at a glance",
              "Quick access to quiz history",
              "Trend view of recent accuracy",
              "Leaderboard jump-off link"
            ].map((item) => (
              <div key={item} className="rounded-2xl border border-slate-200 p-4 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
                {item}
              </div>
            ))}
          </div>
        </section>

        <section className="panel p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Performance</p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">Score trend</h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Last {scoreTrend.length || 0} quizzes</p>
          </div>

          <div className="mt-6 flex h-64 items-end gap-3 rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
            {scoreTrend.length > 0 ? (
              scoreTrend.map((item) => (
                <div key={item.id} className="flex flex-1 flex-col items-center justify-end gap-3">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{item.percentage}%</div>
                  <div className="relative flex h-40 w-full items-end overflow-hidden rounded-t-2xl bg-slate-200 dark:bg-slate-800">
                    <div
                      className="w-full rounded-t-2xl bg-gradient-to-t from-brand-600 to-accent-400 transition-all duration-500"
                      style={{ height: `${Math.max(item.percentage, 8)}%` }}
                    />
                  </div>
                  <div className="text-center text-xs text-slate-500 dark:text-slate-400">{item.label}</div>
                </div>
              ))
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                Finish a quiz to start seeing your trend.
              </div>
            )}
          </div>
        </section>
      </div>

      <div className="grid gap-8 xl:grid-cols-[0.95fr_1.05fr]">
        <section className="panel p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Recent quizzes</p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">Latest activity</h2>
            </div>
            <Link to="/quiz" className="btn-secondary px-4 py-2">
              New attempt
            </Link>
          </div>

          <div className="mt-6 space-y-3">
            {recentQuizzes.length > 0 ? (
              recentQuizzes.map((quiz) => (
                <div
                  key={quiz._id}
                  className="rounded-3xl border border-slate-200 p-4 transition hover:-translate-y-0.5 hover:shadow-card dark:border-slate-800"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{quiz.category} quiz</p>
                      <p className="text-sm capitalize text-slate-500 dark:text-slate-400">{quiz.difficulty} difficulty</p>
                    </div>
                    <div className="rounded-2xl bg-brand-100 px-3 py-2 text-sm font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                      {quiz.score}/{quiz.totalQuestions}
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{new Date(quiz.date).toLocaleString()}</p>
                </div>
              ))
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-300 p-6 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                No recent quizzes yet. Start your first challenge to populate this feed.
              </div>
            )}
          </div>
        </section>

        <section className="panel overflow-hidden p-0">
          <div className="border-b border-slate-200 px-6 py-5 dark:border-slate-800">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Score history</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">Past quiz scores</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
              <thead className="bg-slate-50 dark:bg-slate-900">
                <tr className="text-left text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Difficulty</th>
                  <th className="px-6 py-4">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {scores.length > 0 ? (
                  scores.map((entry) => (
                    <tr key={entry._id} className="text-sm">
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{new Date(entry.date).toLocaleDateString()}</td>
                      <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{entry.category}</td>
                      <td className="px-6 py-4 capitalize text-slate-600 dark:text-slate-300">{entry.difficulty}</td>
                      <td className="px-6 py-4 font-semibold text-brand-700 dark:text-brand-300">
                        {entry.score}/{entry.totalQuestions}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                      Score history will appear here after your first quiz.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};

export default UserDashboard;
