import { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";

const Result = () => {
  const location = useLocation();

  const result = useMemo(() => {
    if (location.state?.result) {
      return location.state.result;
    }

    const storedResult = localStorage.getItem("quiz_result");
    return storedResult ? JSON.parse(storedResult) : null;
  }, [location.state]);

  if (!result) {
    return (
      <div className="panel mx-auto max-w-3xl text-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">No result available yet</h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Complete a quiz to see your score and review the answers.</p>
        <Link to="/quiz" className="btn-primary mt-6">
          Start Quiz
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="panel grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <span className="badge bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            Quiz complete
          </span>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 dark:text-white">Score: {result.score}/{result.totalQuestions}</h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            Review each question below to see what you nailed and what to revisit before your next round.
          </p>
        </div>
        <div className="grid gap-4">
          <div className="rounded-3xl bg-emerald-50 p-5 dark:bg-emerald-500/10">
            <p className="text-sm text-emerald-700 dark:text-emerald-300">Correct</p>
            <p className="mt-2 text-3xl font-bold text-emerald-800 dark:text-emerald-200">{result.correctAnswers}</p>
          </div>
          <div className="rounded-3xl bg-rose-50 p-5 dark:bg-rose-500/10">
            <p className="text-sm text-rose-700 dark:text-rose-300">Wrong</p>
            <p className="mt-2 text-3xl font-bold text-rose-800 dark:text-rose-200">{result.wrongAnswers}</p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        {result.review.map((item, index) => (
          <div key={item.questionId || index} className="panel space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Question {index + 1}</p>
                <h2 className="mt-2 text-xl font-semibold text-slate-900 dark:text-white">{item.question}</h2>
              </div>
              <span
                className={`badge ${
                  item.isCorrect
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                    : "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                }`}
              >
                {item.isCorrect ? "Correct" : "Incorrect"}
              </span>
            </div>
            {item.options && (
              <div className="grid gap-3">
                {item.options.map((option, optionIndex) => {
                  const isSelected = optionIndex === item.selectedAnswer;
                  const isCorrect = optionIndex === item.correctAnswer;

                  return (
                    <div
                      key={option}
                      className={`rounded-2xl border px-4 py-3 text-sm ${
                        isCorrect
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200"
                          : isSelected
                            ? "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
                            : "border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                      }`}
                    >
                      {option}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </section>

      <div className="flex flex-wrap gap-4">
        <Link to="/quiz" className="btn-primary">
          Play Again
        </Link>
        <Link to="/leaderboard" className="btn-secondary">
          View Leaderboard
        </Link>
      </div>
    </div>
  );
};

export default Result;
