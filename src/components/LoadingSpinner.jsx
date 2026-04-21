const LoadingSpinner = ({ label = "Loading..." }) => (
  <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
    <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" />
    <span>{label}</span>
  </div>
);

export default LoadingSpinner;
