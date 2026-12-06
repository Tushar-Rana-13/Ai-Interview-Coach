
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BrainCircuit,
  Code2,
  ClipboardList,
  Clock,
  Sparkles,
  CheckCircle2,
  Loader2,
  ArrowRight,
} from "lucide-react";

import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";

import {
  createInterview,
  generateQuiz,
  generatePersonalizedInterview,
} from "../services/interview.service";

function NewInterview() {
  const navigate = useNavigate();

  const [interviewType, setInterviewType] = useState("interview");
  const [difficulty, setDifficulty] = useState("medium");
  const [duration, setDuration] = useState(30);
  const [questionCount, setQuestionCount] = useState(5);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleStartInterview = async () => {
    try {
      setLoading(true);
      setError("");

      // Step 1: Create an interview session
      const createResponse = await createInterview({
        interviewType,
        difficulty,
        duration: Number(duration),
      });

      const interview =
        createResponse?.data?.data ||
        createResponse?.data ||
        createResponse;

      const interviewId = interview?._id || interview?.id;

      if (!interviewId) {
        throw new Error("Interview session could not be created.");
      }

      // Step 2: Generate questions according to the selected mode
      if (interviewType === "quiz") {
        await generateQuiz(interviewId, Number(questionCount));
      } else {
        await generatePersonalizedInterview(
          interviewId,
          Number(questionCount)
        );
      }

      // Step 3: Navigate to the interview
      navigate(`/interviews/${interviewId}`);
    } catch (err) {
      console.error("Interview creation error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <div className="ml-64">
        <Topbar />

        <main className="p-8">
          <div className="mx-auto max-w-5xl">

            {/* Page heading */}
            <div className="mb-8">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-indigo-600">
                <Sparkles size={16} />
                AI Interview Preparation
              </div>

              <h1 className="text-3xl font-bold text-slate-900">
                Create New Interview
              </h1>

              <p className="mt-2 text-slate-500">
                Customize your interview session and get ready to improve
                your technical skills.
              </p>
            </div>

            {/* Main content */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

              {/* Configuration */}
              <div className="space-y-6 lg:col-span-2">

                {/* Interview type */}
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-5">
                    <h2 className="text-lg font-semibold text-slate-900">
                      Choose interview mode
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Select how you want to practice today.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setInterviewType("interview")}
                      className={`rounded-xl border p-5 text-left transition ${
                        interviewType === "interview"
                          ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100"
                          : "border-slate-200 hover:border-indigo-300"
                      }`}
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <div className="rounded-lg bg-indigo-100 p-3 text-indigo-600">
                          <BrainCircuit size={23} />
                        </div>

                        {interviewType === "interview" && (
                          <CheckCircle2
                            size={20}
                            className="text-indigo-600"
                          />
                        )}
                      </div>

                      <h3 className="font-semibold text-slate-900">
                        AI Interview
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-slate-500">
                        Practice technical, conceptual, and behavioral
                        questions with AI-powered evaluation.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setInterviewType("quiz")}
                      className={`rounded-xl border p-5 text-left transition ${
                        interviewType === "quiz"
                          ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100"
                          : "border-slate-200 hover:border-indigo-300"
                      }`}
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <div className="rounded-lg bg-violet-100 p-3 text-violet-600">
                          <ClipboardList size={23} />
                        </div>

                        {interviewType === "quiz" && (
                          <CheckCircle2
                            size={20}
                            className="text-indigo-600"
                          />
                        )}
                      </div>

                      <h3 className="font-semibold text-slate-900">
                        Technical Quiz
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-slate-500">
                        Test your knowledge through multiple-choice
                        questions and check your results.
                      </p>
                    </button>
                  </div>
                </section>

                {/* Difficulty */}
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-semibold text-slate-900">
                    Select difficulty
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Choose the level that matches your preparation.
                  </p>

                  <div className="mt-5 grid grid-cols-3 gap-3">
                    {["easy", "medium", "hard"].map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setDifficulty(level)}
                        className={`rounded-xl border px-3 py-4 text-sm font-semibold capitalize transition ${
                          difficulty === level
                            ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                            : "border-slate-200 text-slate-600 hover:border-indigo-300"
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </section>

                {/* Duration and question count */}
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-semibold text-slate-900">
                    Session settings
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Set your preferred session length and question count.
                  </p>

                  <div className="mt-6 grid gap-6 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                        <Clock size={16} />
                        Duration
                      </label>

                      <select
                        value={duration}
                        onChange={(e) => setDuration(Number(e.target.value))}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      >
                        <option value={15}>15 minutes</option>
                        <option value={30}>30 minutes</option>
                        <option value={45}>45 minutes</option>
                        <option value={60}>60 minutes</option>
                        <option value={90}>90 minutes</option>
                        <option value={120}>120 minutes</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                        <Code2 size={16} />
                        Number of questions
                      </label>

                      <select
                        value={questionCount}
                        onChange={(e) =>
                          setQuestionCount(Number(e.target.value))
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      >
                        <option value={5}>5 questions</option>
                        <option value={10}>10 questions</option>
                        <option value={15}>15 questions</option>
                      </select>
                    </div>
                  </div>
                </section>

                {/* Error message */}
                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                  </div>
                )}

                {/* Start button */}
                <button
                  type="button"
                  onClick={handleStartInterview}
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-4 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 size={19} className="animate-spin" />
                      Preparing your session...
                    </>
                  ) : (
                    <>
                      Start {interviewType === "quiz" ? "Quiz" : "Interview"}
                      <ArrowRight size={19} />
                    </>
                  )}
                </button>
              </div>

              {/* Session preview */}
              <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-5 flex items-center gap-2">
                  <Sparkles size={19} className="text-indigo-600" />
                  <h2 className="font-semibold text-slate-900">
                    Session Overview
                  </h2>
                </div>

                <div className="space-y-5">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Interview mode
                    </p>
                    <p className="mt-1 font-semibold capitalize text-slate-800">
                      {interviewType === "quiz" ? "Technical Quiz" : "AI Interview"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Difficulty
                    </p>
                    <p className="mt-1 font-semibold capitalize text-slate-800">
                      {difficulty}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Duration
                    </p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {duration} minutes
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Questions
                    </p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {questionCount} questions
                    </p>
                  </div>
                </div>

                <div className="mt-6 rounded-xl bg-indigo-50 p-4">
                  <p className="text-sm font-medium text-indigo-900">
                    Ready to improve?
                  </p>
                  <p className="mt-1 text-xs leading-5 text-indigo-700">
                    Your session will be generated based on your selected
                    preferences.
                  </p>
                </div>
              </aside>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default NewInterview;
