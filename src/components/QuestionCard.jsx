const QuestionCard = ({
  question,
  selectedAnswer,
  onSelectAnswer,
  currentQuestionIndex,
  totalQuestions
}) => (
  <div className="panel space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <span className="badge bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
        Question {currentQuestionIndex + 1} / {totalQuestions}
      </span>
      <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
        <span className="rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800">{question.category}</span>
        <span className="rounded-full bg-slate-100 px-3 py-1 capitalize dark:bg-slate-800">
          {question.difficulty}
        </span>
      </div>
    </div>

    <div className="space-y-3">
      <h2 className="text-2xl font-semibold leading-tight text-slate-900 dark:text-white">{question.question}</h2>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Choose the best answer and move through the quiz at your own pace before the timer ends.
      </p>
    </div>

    <div className="grid gap-3">
      {question.options.map((option, index) => {
        const isSelected = selectedAnswer === index;

        return (
          <button
            key={option}
            type="button"
            onClick={() => onSelectAnswer(index)}
            className={`rounded-2xl border p-4 text-left transition ${
              isSelected
                ? "border-brand-500 bg-brand-50 text-brand-900 ring-4 ring-brand-100 dark:bg-brand-500/15 dark:text-brand-100 dark:ring-brand-900/30"
                : "border-slate-200 bg-white hover:border-brand-300 hover:bg-brand-50/50 dark:border-slate-700 dark:bg-slate-950 dark:hover:border-brand-600 dark:hover:bg-slate-900"
            }`}
          >
            <span className="block text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Option {index + 1}</span>
            <span className="mt-2 block text-base font-medium">{option}</span>
          </button>
        );
      })}
    </div>
  </div>
);

export default QuestionCard;
