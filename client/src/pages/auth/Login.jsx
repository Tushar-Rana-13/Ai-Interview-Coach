
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  BrainCircuit,
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { login, user, loading } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.email || !formData.password) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      setSubmitting(true);

      await login(formData);

      navigate("/dashboard", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Login failed. Please check your credentials."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">

      {/* Left promotional section */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-purple-300/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div className="rounded-xl bg-white/20 p-2.5">
            <BrainCircuit size={27} />
          </div>
          <span className="text-xl font-bold">
            InterviewCoach
          </span>
        </div>

        <div className="relative max-w-lg">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm">
            <Sparkles size={16} />
            Your AI-powered career companion
          </div>

          <h1 className="text-5xl font-bold leading-tight">
            Your next opportunity starts with better preparation.
          </h1>

          <p className="mt-6 text-lg leading-8 text-indigo-100">
            Practice smarter, discover your strengths, and build
            the confidence to succeed in your next interview.
          </p>

          <div className="mt-10 rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-sm">
            <p className="text-lg font-medium leading-8">
              "Preparation turns opportunities into achievements."
            </p>
            <p className="mt-3 text-sm text-indigo-100">
              — InterviewCoach
            </p>
          </div>
        </div>

        <p className="relative text-sm text-indigo-200">
          © 2026 InterviewCoach. All rights reserved.
        </p>
      </div>

      {/* Login form */}
      <div className="flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">

          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-indigo-600 p-2.5 text-white">
              <BrainCircuit size={24} />
            </div>
            <span className="text-xl font-bold">
              Interview<span className="text-indigo-600">Coach</span>
            </span>
          </div>

          <p className="text-sm font-semibold text-indigo-600">
            WELCOME BACK
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            Sign in to your account
          </h2>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            Continue your journey towards becoming interview-ready.
          </p>

          <form onSubmit={handleSubmit} className="mt-9 space-y-5">

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email address
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3.5 transition focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-50">
                <Mail size={19} className="text-slate-400" />

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full bg-transparent text-sm outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Password
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3.5 transition focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-50">
                <LockKeyhole size={19} className="text-slate-400" />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="w-full bg-transparent text-sm outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-4 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Signing in..." : "Sign In"}
              {!submitting && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
