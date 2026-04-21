import { useEffect, useMemo, useState } from "react";

import LoadingSpinner from "../components/LoadingSpinner.jsx";
import api from "../services/api.js";

const initialQuestion = {
  question: "",
  options: ["", "", "", ""],
  correctAnswer: 0,
  category: "",
  difficulty: "easy"
};

const initialCategory = { name: "", description: "" };
const initialSettings = {
  questionsPerQuiz: 10,
  secondsPerQuestion: 30
};
const pageSize = 5;

const paginate = (items, page) => items.slice((page - 1) * pageSize, page * pageSize);

const AdminDashboard = () => {
  const [questions, setQuestions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [results, setResults] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [settingsForm, setSettingsForm] = useState(initialSettings);
  const [questionForm, setQuestionForm] = useState(initialQuestion);
  const [categoryForm, setCategoryForm] = useState(initialCategory);
  const [editingQuestionId, setEditingQuestionId] = useState("");
  const [editingCategoryId, setEditingCategoryId] = useState("");
  const [activeSection, setActiveSection] = useState("overview");
  const [questionSearch, setQuestionSearch] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [questionPage, setQuestionPage] = useState(1);
  const [userPage, setUserPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [analyticsResponse, questionsResponse, categoriesResponse, usersResponse, resultsResponse, settingsResponse] =
        await Promise.all([
          api.get("/admin/analytics"),
          api.get("/admin/questions"),
          api.get("/admin/categories"),
          api.get("/admin/users"),
          api.get("/admin/results"),
          api.get("/admin/settings")
        ]);

      setAnalytics(analyticsResponse.data.analytics);
      setUsers(usersResponse.data.users);
      setResults(resultsResponse.data.results);
      setQuestions(questionsResponse.data.questions);
      setCategories(categoriesResponse.data.categories);
      setSettingsForm({
        questionsPerQuiz: settingsResponse.data.settings?.questionsPerQuiz || initialSettings.questionsPerQuiz,
        secondsPerQuestion: settingsResponse.data.settings?.secondsPerQuestion || initialSettings.secondsPerQuestion
      });
    } catch (loadError) {
      setError(loadError.response?.data?.message || "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const intervalId = setInterval(loadData, 30000);

    return () => clearInterval(intervalId);
  }, []);

  const filteredQuestions = useMemo(
    () =>
      questions.filter((question) =>
        `${question.question} ${question.category} ${question.difficulty}`
          .toLowerCase()
          .includes(questionSearch.toLowerCase())
      ),
    [questions, questionSearch]
  );

  const filteredUsers = useMemo(
    () =>
      users.filter((user) =>
        `${user.name} ${user.email} ${user.role}`.toLowerCase().includes(userSearch.toLowerCase())
      ),
    [users, userSearch]
  );

  const pagedQuestions = paginate(filteredQuestions, questionPage);
  const pagedUsers = paginate(filteredUsers, userPage);
  const questionPageCount = Math.max(1, Math.ceil(filteredQuestions.length / pageSize));
  const userPageCount = Math.max(1, Math.ceil(filteredUsers.length / pageSize));

  const handleQuestionChange = (event) => {
    const { name, value } = event.target;

    setQuestionForm((current) => ({
      ...current,
      [name]: value
    }));
  };

  const handleOptionChange = (index, value) => {
    setQuestionForm((current) => ({
      ...current,
      options: current.options.map((option, optionIndex) => (optionIndex === index ? value : option))
    }));
  };

  const resetQuestionEditor = () => {
    setQuestionForm(initialQuestion);
    setEditingQuestionId("");
  };

  const resetCategoryEditor = () => {
    setCategoryForm(initialCategory);
    setEditingCategoryId("");
  };

  const submitQuestion = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const payload = {
      ...questionForm,
      options: questionForm.options.filter(Boolean),
      correctAnswer: Number(questionForm.correctAnswer)
    };

    try {
      if (editingQuestionId) {
        await api.put(`/admin/questions/${editingQuestionId}`, payload);
      } else {
        await api.post("/admin/questions", payload);
      }

      setSuccess(`Question ${editingQuestionId ? "updated" : "created"} successfully.`);
      resetQuestionEditor();
      await loadData();
      setActiveSection("questions");
    } catch (submitError) {
      setError(submitError.response?.data?.message || "Failed to save question");
    }
  };

  const submitCategory = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    try {
      if (editingCategoryId) {
        await api.put(`/admin/categories/${editingCategoryId}`, categoryForm);
      } else {
        await api.post("/admin/categories", categoryForm);
      }

      setSuccess(`Category ${editingCategoryId ? "updated" : "created"} successfully.`);
      resetCategoryEditor();
      await loadData();
      setActiveSection("categories");
    } catch (submitError) {
      setError(submitError.response?.data?.message || "Failed to save category");
    }
  };

  const editQuestion = (question) => {
    setQuestionForm({
      question: question.question,
      options: [...question.options, "", "", "", ""].slice(0, 4),
      correctAnswer: question.correctAnswer,
      category: question.category,
      difficulty: question.difficulty
    });
    setEditingQuestionId(question._id);
    setActiveSection("composer");
  };

  const editCategory = (category) => {
    setCategoryForm({ name: category.name, description: category.description || "" });
    setEditingCategoryId(category._id);
    setActiveSection("categories");
  };

  const removeQuestion = async (id) => {
    try {
      await api.delete(`/admin/questions/${id}`);
      setSuccess("Question deleted successfully.");
      await loadData();
    } catch (deleteError) {
      setError(deleteError.response?.data?.message || "Failed to delete question");
    }
  };

  const removeCategory = async (id) => {
    try {
      await api.delete(`/admin/categories/${id}`);
      setSuccess("Category deleted successfully.");
      await loadData();
    } catch (deleteError) {
      setError(deleteError.response?.data?.message || "Failed to delete category");
    }
  };

  const submitSettings = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    try {
      await api.put("/admin/settings", {
        questionsPerQuiz: Number(settingsForm.questionsPerQuiz),
        secondsPerQuestion: Number(settingsForm.secondsPerQuestion)
      });
      setSuccess("Quiz settings updated successfully.");
      await loadData();
      setActiveSection("settings");
    } catch (submitError) {
      setError(submitError.response?.data?.message || "Failed to save settings");
    }
  };

  const statCards = [
    { label: "Total users", value: analytics?.totalUsers || 0 },
    { label: "Total questions", value: analytics?.totalQuestions || 0 },
    { label: "Total quizzes", value: analytics?.totalQuizzesTaken || 0 },
    { label: "Average score", value: `${analytics?.averageScore || 0}%` }
  ];

  const navItems = [
    { id: "overview", label: "Overview" },
    { id: "composer", label: "Question Builder" },
    { id: "questions", label: "Questions" },
    { id: "categories", label: "Categories" },
    { id: "settings", label: "Settings" },
    { id: "users", label: "Users" },
    { id: "results", label: "Results" }
  ];

  if (loading) {
    return (
      <div className="panel">
        <LoadingSpinner label="Loading admin dashboard..." />
      </div>
    );
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="panel h-fit p-5 xl:sticky xl:top-28">
        <div className="rounded-3xl bg-gradient-to-br from-brand-700 to-brand-900 p-5 text-white">
          <p className="text-xs uppercase tracking-[0.25em] text-brand-100">Admin console</p>
          <h1 className="mt-3 text-2xl font-bold">Quiz operations</h1>
          <p className="mt-2 text-sm leading-6 text-brand-100">
            Manage content, watch platform health, and review quiz activity in real time.
          </p>
        </div>

        <nav className="mt-6 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSection(item.id)}
              className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm font-semibold transition ${
                activeSection === item.id
                  ? "bg-brand-600 text-white"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="mt-6 rounded-3xl border border-slate-200 p-4 dark:border-slate-800">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">Live refresh</p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Analytics and activity refresh every 30 seconds while this dashboard is open.
          </p>
        </div>
      </aside>

      <div className="space-y-8">
        {error && <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">{error}</div>}
        {success && <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">{success}</div>}

        <section className="overflow-hidden rounded-[2rem] border border-white/50 bg-gradient-to-br from-slate-950 via-brand-900 to-brand-700 p-8 text-white shadow-card">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {statCards.map((card) => (
              <div key={card.label} className="rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur">
                <p className="text-sm text-slate-200">{card.label}</p>
                <p className="mt-3 text-3xl font-bold">{card.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-3xl border border-white/10 bg-white/10 px-5 py-4 text-sm text-slate-100">
            Current live quiz setup: {settingsForm.questionsPerQuiz} questions per quiz and {settingsForm.secondsPerQuestion} seconds per question.
          </div>
        </section>

        {(activeSection === "overview" || activeSection === "composer") && (
          <section className="grid gap-8 2xl:grid-cols-[1.05fr_0.95fr]">
            <form onSubmit={submitQuestion} className="panel space-y-4 p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Question builder</p>
                  <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
                    {editingQuestionId ? "Edit question" : "Add new question"}
                  </h2>
                </div>
                {editingQuestionId && (
                  <button type="button" onClick={resetQuestionEditor} className="btn-secondary px-4 py-2">
                    Cancel
                  </button>
                )}
              </div>

              <textarea
                className="input min-h-28"
                name="question"
                value={questionForm.question}
                onChange={handleQuestionChange}
                placeholder="Write a clear quiz question"
                required
              />

              <div className="grid gap-3 sm:grid-cols-2">
                {questionForm.options.map((option, index) => (
                  <input
                    key={`option-${index + 1}`}
                    className="input"
                    value={option}
                    onChange={(event) => handleOptionChange(index, event.target.value)}
                    placeholder={`Option ${index + 1}`}
                    required={index < 2}
                  />
                ))}
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <select
                  className="input"
                  name="correctAnswer"
                  value={questionForm.correctAnswer}
                  onChange={handleQuestionChange}
                >
                  {[0, 1, 2, 3].map((value) => (
                    <option key={value} value={value}>
                      Correct option {value + 1}
                    </option>
                  ))}
                </select>
                <input
                  className="input"
                  name="category"
                  value={questionForm.category}
                  onChange={handleQuestionChange}
                  placeholder="Category"
                  required
                />
                <select className="input" name="difficulty" value={questionForm.difficulty} onChange={handleQuestionChange}>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>

              <button type="submit" className="btn-primary">
                {editingQuestionId ? "Update Question" : "Create Question"}
              </button>
            </form>

            <div className="grid gap-8">
              <div className="panel p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Analytics</p>
                    <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">Difficulty mix</h2>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  {Object.entries(analytics?.quizzesByDifficulty || {}).length > 0 ? (
                    Object.entries(analytics.quizzesByDifficulty).map(([difficulty, count]) => {
                      const max = Math.max(...Object.values(analytics.quizzesByDifficulty), 1);
                      const width = `${Math.max((count / max) * 100, 12)}%`;

                      return (
                        <div key={difficulty} className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-medium capitalize text-slate-900 dark:text-white">{difficulty}</span>
                            <span className="text-slate-500 dark:text-slate-400">{count} quizzes</span>
                          </div>
                          <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-800">
                            <div className="h-3 rounded-full bg-gradient-to-r from-brand-500 to-accent-400" style={{ width }} />
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400">Analytics will populate as results come in.</p>
                  )}
                </div>
              </div>

              <form onSubmit={submitCategory} className="panel space-y-4 p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Category manager</p>
                    <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
                      {editingCategoryId ? "Edit category" : "Add category"}
                    </h2>
                  </div>
                  {editingCategoryId && (
                    <button type="button" onClick={resetCategoryEditor} className="btn-secondary px-4 py-2">
                      Cancel
                    </button>
                  )}
                </div>

                <input
                  className="input"
                  name="name"
                  value={categoryForm.name}
                  onChange={(event) => setCategoryForm((current) => ({ ...current, name: event.target.value }))}
                  placeholder="Category name"
                  required
                />
                <textarea
                  className="input min-h-24"
                  name="description"
                  value={categoryForm.description}
                  onChange={(event) => setCategoryForm((current) => ({ ...current, description: event.target.value }))}
                  placeholder="Short description"
                />
                <button type="submit" className="btn-primary">
                  {editingCategoryId ? "Update Category" : "Create Category"}
                </button>
              </form>
            </div>
          </section>
        )}

        {(activeSection === "overview" || activeSection === "questions") && (
          <section className="panel overflow-hidden p-0">
            <div className="flex flex-col gap-4 border-b border-slate-200 px-6 py-5 dark:border-slate-800 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Questions</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">Manage question bank</h2>
              </div>
              <input
                className="input md:max-w-xs"
                value={questionSearch}
                onChange={(event) => {
                  setQuestionSearch(event.target.value);
                  setQuestionPage(1);
                }}
                placeholder="Search questions"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                <thead className="bg-slate-50 dark:bg-slate-900">
                  <tr className="text-left text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                    <th className="px-6 py-4">Question</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Difficulty</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {pagedQuestions.map((question) => (
                    <tr key={question._id} className="align-top text-sm">
                      <td className="px-6 py-4">
                        <p className="font-medium text-slate-900 dark:text-white">{question.question}</p>
                        <p className="mt-1 text-slate-500 dark:text-slate-400">
                          Correct: {question.options[question.correctAnswer]}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{question.category}</td>
                      <td className="px-6 py-4 capitalize text-slate-600 dark:text-slate-300">{question.difficulty}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-2">
                          <button type="button" onClick={() => editQuestion(question)} className="btn-secondary px-4 py-2">
                            Edit
                          </button>
                          <button type="button" onClick={() => removeQuestion(question._id)} className="btn-primary bg-rose-600 hover:bg-rose-700">
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4 text-sm dark:border-slate-800">
              <p className="text-slate-500 dark:text-slate-400">
                Showing {pagedQuestions.length} of {filteredQuestions.length} questions
              </p>
              <div className="flex gap-2">
                <button type="button" className="btn-secondary px-4 py-2" disabled={questionPage === 1} onClick={() => setQuestionPage((page) => Math.max(page - 1, 1))}>
                  Prev
                </button>
                <div className="rounded-2xl bg-slate-100 px-4 py-2 dark:bg-slate-800">
                  {questionPage}/{questionPageCount}
                </div>
                <button
                  type="button"
                  className="btn-secondary px-4 py-2"
                  disabled={questionPage === questionPageCount}
                  onClick={() => setQuestionPage((page) => Math.min(page + 1, questionPageCount))}
                >
                  Next
                </button>
              </div>
            </div>
          </section>
        )}

        {(activeSection === "overview" || activeSection === "categories") && (
          <section className="panel p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Categories</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">Content groups</h2>
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {categories.map((category) => (
                <div key={category._id} className="rounded-3xl border border-slate-200 p-5 dark:border-slate-800">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{category.name}</p>
                      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{category.description || "No description provided."}</p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => editCategory(category)} className="btn-secondary px-4 py-2">
                        Edit
                      </button>
                      <button type="button" onClick={() => removeCategory(category._id)} className="btn-primary bg-rose-600 hover:bg-rose-700">
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {(activeSection === "overview" || activeSection === "settings") && (
          <section className="panel p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Settings</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">Quiz control panel</h2>
              </div>
            </div>

            <form onSubmit={submitSettings} className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr_auto]">
              <div>
                <label className="mb-2 block text-sm font-semibold">Questions per quiz</label>
                <input
                  className="input"
                  type="number"
                  min="1"
                  max="50"
                  value={settingsForm.questionsPerQuiz}
                  onChange={(event) =>
                    setSettingsForm((current) => ({
                      ...current,
                      questionsPerQuiz: event.target.value
                    }))
                  }
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold">Seconds per question</label>
                <input
                  className="input"
                  type="number"
                  min="5"
                  max="300"
                  value={settingsForm.secondsPerQuestion}
                  onChange={(event) =>
                    setSettingsForm((current) => ({
                      ...current,
                      secondsPerQuestion: event.target.value
                    }))
                  }
                />
              </div>
              <div className="flex items-end">
                <button type="submit" className="btn-primary w-full lg:w-auto">
                  Save Settings
                </button>
              </div>
            </form>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-3xl border border-slate-200 p-5 dark:border-slate-800">
                <p className="text-sm text-slate-500 dark:text-slate-400">Per-question timer</p>
                <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                  {settingsForm.secondsPerQuestion}s
                </p>
              </div>
              <div className="rounded-3xl border border-slate-200 p-5 dark:border-slate-800">
                <p className="text-sm text-slate-500 dark:text-slate-400">Questions each round</p>
                <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                  {settingsForm.questionsPerQuiz}
                </p>
              </div>
              <div className="rounded-3xl border border-slate-200 p-5 dark:border-slate-800">
                <p className="text-sm text-slate-500 dark:text-slate-400">Total round timer</p>
                <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                  {Number(settingsForm.questionsPerQuiz) * Number(settingsForm.secondsPerQuestion)}s
                </p>
              </div>
            </div>
          </section>
        )}

        {(activeSection === "overview" || activeSection === "users") && (
          <section className="panel overflow-hidden p-0">
            <div className="flex flex-col gap-4 border-b border-slate-200 px-6 py-5 dark:border-slate-800 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Users</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">All platform users</h2>
              </div>
              <input
                className="input md:max-w-xs"
                value={userSearch}
                onChange={(event) => {
                  setUserSearch(event.target.value);
                  setUserPage(1);
                }}
                placeholder="Search users"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                <thead className="bg-slate-50 dark:bg-slate-900">
                  <tr className="text-left text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {pagedUsers.map((user) => (
                    <tr key={user._id} className="text-sm">
                      <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{user.name}</td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{user.email}</td>
                      <td className="px-6 py-4">
                        <span className={`badge ${user.role === "admin" ? "bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{new Date(user.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4 text-sm dark:border-slate-800">
              <p className="text-slate-500 dark:text-slate-400">
                Showing {pagedUsers.length} of {filteredUsers.length} users
              </p>
              <div className="flex gap-2">
                <button type="button" className="btn-secondary px-4 py-2" disabled={userPage === 1} onClick={() => setUserPage((page) => Math.max(page - 1, 1))}>
                  Prev
                </button>
                <div className="rounded-2xl bg-slate-100 px-4 py-2 dark:bg-slate-800">
                  {userPage}/{userPageCount}
                </div>
                <button
                  type="button"
                  className="btn-secondary px-4 py-2"
                  disabled={userPage === userPageCount}
                  onClick={() => setUserPage((page) => Math.min(page + 1, userPageCount))}
                >
                  Next
                </button>
              </div>
            </div>
          </section>
        )}

        {(activeSection === "overview" || activeSection === "results") && (
          <section className="panel overflow-hidden p-0">
            <div className="border-b border-slate-200 px-6 py-5 dark:border-slate-800">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Quiz results</p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">Latest attempts</h2>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                <thead className="bg-slate-50 dark:bg-slate-900">
                  <tr className="text-left text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                    <th className="px-6 py-4">Player</th>
                    <th className="px-6 py-4">Score</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Difficulty</th>
                    <th className="px-6 py-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {results.slice(0, 10).map((result) => (
                    <tr key={result.id} className="text-sm">
                      <td className="px-6 py-4">
                        <p className="font-medium text-slate-900 dark:text-white">{result.user.name}</p>
                        <p className="text-slate-500 dark:text-slate-400">{result.user.email}</p>
                      </td>
                      <td className="px-6 py-4 font-semibold text-brand-700 dark:text-brand-300">
                        {result.score}/{result.totalQuestions}
                      </td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{result.category}</td>
                      <td className="px-6 py-4 capitalize text-slate-600 dark:text-slate-300">{result.difficulty}</td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{new Date(result.date).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
