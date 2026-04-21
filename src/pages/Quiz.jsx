import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import LoadingSpinner from "../components/LoadingSpinner.jsx";
import QuestionCard from "../components/QuestionCard.jsx";
import Timer from "../components/Timer.jsx";
import { useQuiz } from "../context/QuizContext.jsx";
import api from "../services/api.js";

const Quiz = () => {
  const navigate = useNavigate();
  const {
    quizState,
    loading,
    submitting,
    settingsLoading,
    error,
    fetchQuizSettings,
    fetchQuestions,
    answerQuestion,
    goToQuestion,
    setRemainingTime,
    submitQuiz
  } = useQuiz();
  const [filters, setFilters] = useState(quizState.filters);
  const [categories, setCategories] = useState([]);
  const hasSubmittedRef = useRef(false);

  useEffect(() => {
    const loadMeta = async () => {
      try {
        const [{ data: categoriesData }] = await Promise.all([
          api.get("/questions/meta/categories"),
          fetchQuizSettings()
        ]);
        setCategories(categoriesData.categories.map((category) => category.name));
      } catch {
        setCategories([]);
      }
    };

    loadMeta();
  }, []);

  const startQuiz = async () => {
    hasSubmittedRef.current = false;
    await fetchQuestions(filters);
  };

  const handleExpire = async () => {
    if (hasSubmittedRef.current || quizState.questions.length === 0) {
      return;
    }

    hasSubmittedRef.current = true;
    try {
      const result = await submitQuiz();
      navigate("/result", { state: { result } });
    } catch {
      hasSubmittedRef.current = false;
    }
  };

  const handleManualSubmit = async () => {
    if (hasSubmittedRef.current) {
      return;
    }

    hasSubmittedRef.current = true;
    try {
      const result = await submitQuiz();
      navigate("/result", { state: { result } });
    } catch {
      hasSubmittedRef.current = false;
    }
  };

  const question = quizState.questions[quizState.currentQuestionIndex];
  const answeredCount = useMemo(
    () => Object.keys(quizState.answers).length,
    [quizState.answers]
  );
  const totalDuration = quizState.quizSettings.questionsPerQuiz * quizState.quizSettings.secondsPerQuestion;

  return (
    <div className="space-y-8">
      <section className="panel grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="space-y-3">
          <span className="badge bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
            Timed challenge
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Build momentum with an admin-controlled timed challenge
          </h1>
          <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
            Pick a category or difficulty, launch a randomized quiz, and answer each round with{" "}
            {quizState.quizSettings.secondsPerQuestion} seconds per question.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 sm:col-span-2 lg:col-span-1">
            {quizState.quizSettings.questionsPerQuiz} questions per quiz and {quizState.quizSettings.secondsPerQuestion} seconds per question
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold">Category</label>
            <select
              className="input"
              value={filters.category}
              onChange={(event) => setFilters((current) => ({ ...current, category: event.target.value }))}
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold">Difficulty</label>
            <select
              className="input"
              value={filters.difficulty}
              onChange={(event) => setFilters((current) => ({ ...current, difficulty: event.target.value }))}
            >
              <option value="all">All difficulty levels</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          <button
            type="button"
            onClick={startQuiz}
            className="btn-primary sm:col-span-2 lg:col-span-1"
            disabled={settingsLoading}
          >
            {settingsLoading ? "Loading Settings..." : "Start New Quiz"}
          </button>
        </div>
      </section>

      {loading ? (
        <div className="panel">
          <LoadingSpinner label="Loading quiz questions..." />
        </div>
      ) : quizState.questions.length === 0 ? (
        <div className="panel text-center">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Your next round is one click away</h2>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            Start a quiz to load 10 randomized questions from the database.
          </p>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
          <div className="space-y-6">
            <Timer
              remainingTime={quizState.remainingTime}
              totalDuration={totalDuration}
              setRemainingTime={setRemainingTime}
              onExpire={handleExpire}
            />

            <div className="panel space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Progress</h3>
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  {answeredCount} / {quizState.questions.length} answered
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {quizState.questions.map((item, index) => {
                  const isAnswered = quizState.answers[item._id] !== undefined;
                  const isCurrent = index === quizState.currentQuestionIndex;

                  return (
                    <button
                      key={item._id}
                      type="button"
                      onClick={() => goToQuestion(index)}
                      className={`h-11 rounded-2xl text-sm font-semibold transition ${
                        isCurrent
                          ? "bg-brand-600 text-white"
                          : isAnswered
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {index + 1}
                    </button>
                  );
                })}
              </div>
              <button type="button" onClick={handleManualSubmit} className="btn-primary w-full" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Quiz"}
              </button>
            </div>

            {error && <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">{error}</div>}
          </div>

          {question && (
            <div className="space-y-4">
              <QuestionCard
                question={question}
                selectedAnswer={quizState.answers[question._id]}
                onSelectAnswer={(selectedAnswer) => answerQuestion(question._id, selectedAnswer)}
                currentQuestionIndex={quizState.currentQuestionIndex}
                totalQuestions={quizState.questions.length}
              />
              <div className="flex justify-between gap-4">
                <button
                  type="button"
                  onClick={() => goToQuestion(Math.max(quizState.currentQuestionIndex - 1, 0))}
                  className="btn-secondary flex-1"
                  disabled={quizState.currentQuestionIndex === 0}
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() =>
                    goToQuestion(Math.min(quizState.currentQuestionIndex + 1, quizState.questions.length - 1))
                  }
                  className="btn-primary flex-1"
                  disabled={quizState.currentQuestionIndex === quizState.questions.length - 1}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Quiz;
