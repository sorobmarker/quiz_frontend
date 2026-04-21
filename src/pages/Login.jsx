import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";
import { getDashboardRoute } from "../utils/auth.js";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await login(formData);
      navigate(location.state?.from?.pathname || getDashboardRoute(data.user.role), { replace: true });
    } catch (submitError) {
      setError(submitError.response?.data?.message || "Unable to login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-8 lg:grid-cols-2">
      <section className="panel p-8">
        <span className="badge bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
          Welcome back
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Login to continue your streak</h1>
        <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
          Enter your credentials to open the right dashboard automatically, resume your progress, and keep climbing.
        </p>
      </section>

      <form onSubmit={handleSubmit} className="panel space-y-5 p-8">
        <div>
          <label className="mb-2 block text-sm font-semibold">Email</label>
          <input
            className="input"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold">Password</label>
          <input
            className="input"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your password"
            required
          />
        </div>

        {error && <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">{error}</div>}

        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? "Signing in..." : "Login"}
        </button>

        <p className="text-center text-sm text-slate-500 dark:text-slate-400">
          New here?{" "}
          <Link to="/register" className="font-semibold text-brand-600 dark:text-brand-300">
            Create an account
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Login;
