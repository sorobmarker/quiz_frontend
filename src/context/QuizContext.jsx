import { createContext, useContext, useEffect, useMemo, useState } from "react";

import api from "../services/api.js";

const defaultQuizSettings = {
  questionsPerQuiz: 10,
  secondsPerQuestion: 30
};
const askedQuestionsStorageKey = "quiz_recent_questions";

const QuizContext = createContext(null);

const emptyState = {
  questions: [],
  currentQuestionIndex: 0,
  answers: {},
  remainingTime: defaultQuizSettings.questionsPerQuiz * defaultQuizSettings.secondsPerQuestion,
  quizSettings: defaultQuizSettings,
  filters: {
    category: "all",
    difficulty: "all"
  }
};

export const QuizProvider = ({ children }) => {
  const [quizState, setQuizState] = useState(() => {
    const storedQuiz = localStorage.getItem("quiz_progress");
    if (!storedQuiz) {
      return emptyState;
    }

    const parsedQuiz = JSON.parse(storedQuiz);

    return {
      ...emptyState,
      ...parsedQuiz,
      quizSettings: {
        ...defaultQuizSettings,
        ...parsedQuiz.quizSettings
      }
    };
  });
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [settingsLoading, setSettingsLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem("quiz_progress", JSON.stringify(quizState));
  }, [quizState]);

  const getRecentQuestionStore = () => {
    const stored = localStorage.getItem(askedQuestionsStorageKey);
    return stored ? JSON.parse(stored) : {};
  };

  const getQuestionHistoryKey = (filters) => `${filters.category || "all"}::${filters.difficulty || "all"}`;

  const getRecentQuestionIds = (filters) => {
    const store = getRecentQuestionStore();
    return store[getQuestionHistoryKey(filters)] || [];
  };

  const saveRecentQuestionIds = (filters, questionIds, questionLimit) => {
    const store = getRecentQuestionStore();
    const historyKey = getQuestionHistoryKey(filters);
    const existingIds = store[historyKey] || [];
    const mergedIds = [...existingIds, ...questionIds];
    const uniqueIds = Array.from(new Set(mergedIds)).slice(-Math.max(questionLimit * 3, questionLimit));

    localStorage.setItem(
      askedQuestionsStorageKey,
      JSON.stringify({
        ...store,
        [historyKey]: uniqueIds
      })
    );
  };

  const fetchQuizSettings = async () => {
    setSettingsLoading(true);

    try {
      const { data } = await api.get("/quiz/settings");
      const settings = data.settings || defaultQuizSettings;

      setQuizState((current) => ({
        ...current,
        quizSettings: settings,
        remainingTime:
          current.questions.length > 0 ? current.remainingTime : settings.questionsPerQuiz * settings.secondsPerQuestion
      }));

      return settings;
    } catch (fetchError) {
      setError(fetchError.response?.data?.message || "Failed to load quiz settings");
      return defaultQuizSettings;
    } finally {
      setSettingsLoading(false);
    }
  };

  const fetchQuestions = async (filters = quizState.filters) => {
    setLoading(true);
    setError("");

    try {
      const settings = await fetchQuizSettings();
      const recentQuestionIds = getRecentQuestionIds(filters);
      const params = {
        limit: settings.questionsPerQuiz,
        randomize: true,
        category: filters.category,
        difficulty: filters.difficulty,
        excludeIds: recentQuestionIds.join(",")
      };
      const { data } = await api.get("/questions", { params });
      saveRecentQuestionIds(
        filters,
        data.questions.map((question) => question._id),
        settings.questionsPerQuiz
      );

      setQuizState({
        questions: data.questions,
        currentQuestionIndex: 0,
        answers: {},
        remainingTime: settings.questionsPerQuiz * settings.secondsPerQuestion,
        quizSettings: settings,
        filters
      });
    } catch (fetchError) {
      setError(fetchError.response?.data?.message || "Failed to load quiz questions");
    } finally {
      setLoading(false);
    }
  };

  const answerQuestion = (questionId, selectedAnswer) => {
    setQuizState((current) => ({
      ...current,
      answers: {
        ...current.answers,
        [questionId]: selectedAnswer
      }
    }));
  };

  const goToQuestion = (index) => {
    setQuizState((current) => ({
      ...current,
      currentQuestionIndex: index
    }));
  };

  const setRemainingTime = (value) => {
    setQuizState((current) => ({
      ...current,
      remainingTime: typeof value === "function" ? value(current.remainingTime) : value
    }));
  };

  const resetQuiz = () => {
    setQuizState(emptyState);
    localStorage.removeItem("quiz_progress");
  };

  const submitQuiz = async () => {
    setSubmitting(true);
    setError("");

    try {
      const answers = quizState.questions.map((question) => ({
        questionId: question._id,
        selectedAnswer:
          quizState.answers[question._id] !== undefined ? Number(quizState.answers[question._id]) : -1
      }));

      const { data } = await api.post("/quiz/submit", {
        answers,
        category: quizState.filters.category === "all" ? "Mixed" : quizState.filters.category,
        difficulty: quizState.filters.difficulty
      });

      localStorage.setItem("quiz_result", JSON.stringify(data.result));
      resetQuiz();
      return data.result;
    } catch (submitError) {
      setError(submitError.response?.data?.message || "Failed to submit quiz");
      throw submitError;
    } finally {
      setSubmitting(false);
    }
  };

  const value = useMemo(
    () => ({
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
      submitQuiz,
      resetQuiz
    }),
    [quizState, loading, submitting, settingsLoading, error]
  );

  return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>;
};

export const useQuiz = () => useContext(QuizContext);
