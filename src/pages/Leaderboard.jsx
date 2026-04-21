import { useEffect, useState } from "react";

import LoadingSpinner from "../components/LoadingSpinner.jsx";
import api from "../services/api.js";

const Leaderboard = () => {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadLeaderboard = async () => {
      try {
        const { data } = await api.get("/leaderboard");
        setEntries(data.leaderboard);
      } catch (loadError) {
        setError(loadError.response?.data?.message || "Failed to load leaderboard");
      } finally {
        setLoading(false);
      }
    };

    loadLeaderboard();
  }, []);

  return (
    <div className="space-y-8">
      <section className="panel p-8">
        <span className="badge bg-accent-100 text-accent-600 dark:bg-accent-500/15 dark:text-accent-400">
          Top performers
        </span>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 dark:text-white">Leaderboard</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
          See who is leading the challenge. Scores are ranked by best performance, number of questions, and earlier completion time.
        </p>
      </section>

      {loading ? (
        <div className="panel">
          <LoadingSpinner label="Loading leaderboard..." />
        </div>
      ) : error ? (
        <div className="panel text-sm text-rose-600 dark:text-rose-300">{error}</div>
      ) : (
        <div className="panel overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
              <thead className="bg-slate-50 dark:bg-slate-900">
                <tr className="text-left text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                  <th className="px-6 py-4">Rank</th>
                  <th className="px-6 py-4">Player</th>
                  <th className="px-6 py-4">Score</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Difficulty</th>
                  <th className="px-6 py-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {entries.map((entry) => (
                  <tr key={entry.id} className="text-sm">
                    <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">#{entry.rank}</td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-900 dark:text-white">{entry.user}</p>
                      <p className="text-slate-500 dark:text-slate-400">{entry.email}</p>
                    </td>
                    <td className="px-6 py-4 font-semibold text-brand-700 dark:text-brand-300">
                      {entry.score}/{entry.totalQuestions}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{entry.category}</td>
                    <td className="px-6 py-4 capitalize text-slate-600 dark:text-slate-300">{entry.difficulty}</td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                      {new Date(entry.date).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
