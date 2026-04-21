import { useEffect } from "react";

const Timer = ({ remainingTime, totalDuration, setRemainingTime, onExpire }) => {
  useEffect(() => {
    if (remainingTime <= 0) {
      onExpire();
      return undefined;
    }

    const timer = setInterval(() => {
      setRemainingTime((currentTime) => currentTime - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [remainingTime, setRemainingTime, onExpire]);

  const progress = Math.max((remainingTime / Math.max(totalDuration, 1)) * 100, 0);

  return (
    <div className="panel space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Time remaining</p>
          <p className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{remainingTime}s</p>
        </div>
        <span className="badge bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
          Timed challenge
        </span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-accent-500 to-brand-600 transition-all duration-1000"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};

export default Timer;
