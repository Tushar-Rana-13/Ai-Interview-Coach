
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Lightbulb,
  Loader2,
  MessageSquare,
  Target,
  TrendingUp,
  Trophy,
  AlertCircle,
} from "lucide-react";

import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";

import {
  generateFinalInterviewReport,
  getInterviewById,
  getQuizResult,
} from "../services/interview.service";

// Reusable score card
function ScoreCard({ title, score, icon: Icon, color }) {
  const hasScore =
    score !== null &&
    score !== undefined &&
    Number.isFinite(Number(score));

  const numericScore = hasScore ? Number(score) : null;

  const percentage = hasScore
    ? Math.min(Math.max((numericScore / 10) * 100, 0), 100)
    : 0;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <div className={`rounded-xl p-2 ${color}`}>
          <Icon size={20} />
        </div>
      </div>

      <div className="mt-4 flex items-end gap-2">
        <span className="text-3xl font-bold text-gray-900">
          {hasScore ? numericScore.toFixed(1) : "Not available"}
        </span>

        {hasScore && (
          <span className="mb-1 text-sm text-gray-400">/ 10</span>
        )}
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100">
        {hasScore && (
          <div
            className="h-full rounded-full bg-indigo-600 transition-all"
            style={{ width: `${percentage}%` }}
          />
        )}
      </div>
    </div>
  );
}

// Quiz report
function QuizResultView({ result, navigate }) {
  const {
    score = 0,
    totalQuestions = 0,
    percentage = 0,
    difficulty,
    results = [],
    completedAt,
  } = result;

  const correctCount = results.filter(
    (item) => item.isCorrect
  ).length;

  const incorrectCount = results.length - correctCount;

  return (
    <div className="mx-auto max-w-7xl space-y-7 px-4 py-8 sm:px-6 lg:px-8">
      <button
        onClick={() => navigate("/interviews")}
        className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-indigo-600"
      >
        <ArrowLeft size={17} />
        Back to interviews
      </button>

      <div>
        <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
          Quiz completed
        </span>

        <h1 className="mt-4 text-2xl font-bold text-gray-900 sm:text-3xl">
          Quiz Performance Report
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Review your performance and learn from every answer.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Your Score",
            value: `${score} / ${totalQuestions}`,
            icon: Trophy,
          },
          {
            label: "Percentage",
            value: `${percentage}%`,
            icon: TrendingUp,
          },
          {
            label: "Correct Answers",
            value: correctCount,
            icon: CheckCircle2,
          },
          {
            label: "Incorrect Answers",
            value: incorrectCount,
            icon: AlertCircle,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{item.label}</p>
                <Icon className="text-indigo-600" size={21} />
              </div>

              <p className="mt-4 text-2xl font-bold text-gray-900">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-gray-900">
              Overall Performance
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Your quiz accuracy
            </p>
          </div>

          <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold capitalize text-indigo-600">
            {difficulty} difficulty
          </span>
        </div>

        <div className="mt-5 h-3 overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all"
            style={{
              width: `${Math.min(Math.max(percentage, 0), 100)}%`,
            }}
          />
        </div>

        <div className="mt-3 flex justify-between text-sm text-gray-500">
          <span>{correctCount} correct answers</span>
          <span>{percentage}% accuracy</span>
        </div>

        {completedAt && (
          <p className="mt-4 flex items-center gap-2 text-xs text-gray-400">
            <Clock size={14} />
            Completed on {new Date(completedAt).toLocaleString()}
          </p>
        )}
      </section>

      <section>
        <div className="mb-5 flex items-center gap-2">
          <BookOpen className="text-indigo-600" size={21} />
          <h2 className="text-lg font-bold text-gray-900">
            Question-wise Analysis
          </h2>
        </div>

        {results.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-6 text-sm text-gray-500">
            No question details are available.
          </div>
        ) : (
          <div className="space-y-5">
            {results.map((item, index) => (
              <div
                key={item.questionId || index}
                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Question {index + 1}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      item.isCorrect
                        ? "bg-green-50 text-green-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {item.isCorrect ? "Correct" : "Incorrect"}
                  </span>
                </div>

                <h3 className="mt-4 font-semibold leading-7 text-gray-900">
                  {item.questionText}
                </h3>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div
                    className={`rounded-xl border p-4 ${
                      item.isCorrect
                        ? "border-green-200 bg-green-50"
                        : "border-red-200 bg-red-50"
                    }`}
                  >
                    <p className="text-xs font-semibold uppercase text-gray-500">
                      Your Answer
                    </p>

                    <p className="mt-2 text-sm font-medium text-gray-800">
                      {item.userAnswer || "Not answered"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                    <p className="text-xs font-semibold uppercase text-gray-500">
                      Correct Answer
                    </p>

                    <p className="mt-2 text-sm font-medium text-gray-800">
                      {item.correctAnswer || "Not available"}
                    </p>
                  </div>
                </div>

                {item.explanation && (
                  <div className="mt-4 rounded-xl bg-indigo-50 p-4">
                    <p className="flex items-center gap-2 text-xs font-semibold uppercase text-indigo-600">
                      <Lightbulb size={15} />
                      Explanation
                    </p>

                    <p className="mt-2 text-sm leading-6 text-gray-700">
                      {item.explanation}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-gray-900 p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-bold text-white">Keep practicing!</h2>
          <p className="mt-1 text-sm text-gray-400">
            Learn from your mistakes and improve your score.
          </p>
        </div>

        <button
          onClick={() => navigate("/interviews/new")}
          className="rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-400"
        >
          Take Another Quiz
        </button>
      </div>
    </div>
  );
}

function InterviewReport() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [report, setReport] = useState(null);
  const [quizResult, setQuizResult] = useState(null);
  const [interviewType, setInterviewType] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReport = async () => {
    try {
      setLoading(true);
      setError("");

      setReport(null);
      setQuizResult(null);

      const interviewResponse = await getInterviewById(id);
      const interview = interviewResponse.data;

      const type = interview.interviewType;
      setInterviewType(type);

      if (type === "quiz") {
        const resultResponse = await getQuizResult(id);
        setQuizResult(resultResponse.data);
      } else if (type === "interview") {
        const reportResponse = await generateFinalInterviewReport(id);
        setReport(reportResponse.data);
      } else {
        throw new Error("Unsupported interview session type.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load your report."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [id]);

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />

        <main className="ml-56 min-w-0 flex-1">
          <Topbar />

          <div className="flex min-h-[70vh] flex-col items-center justify-center">
            <Loader2
              className="mb-4 animate-spin text-indigo-600"
              size={38}
            />

            <h2 className="text-lg font-semibold text-gray-800">
              Preparing your report
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Analyzing your performance...
            </p>
          </div>
        </main>
      </div>
    );
  }

  // Error state
  if (error || (!report && !quizResult)) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />

        <main className="ml-56 min-w-0 flex-1">
          <Topbar />

          <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-6 text-center">
            <div className="rounded-full bg-red-50 p-4">
              <AlertCircle className="text-red-500" size={32} />
            </div>

            <h2 className="mt-5 text-xl font-bold text-gray-900">
              Report unavailable
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              {error || "We couldn't load your report."}
            </p>

            <button
              onClick={fetchReport}
              className="mt-6 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Try again
            </button>

            <button
              onClick={() => navigate("/interviews")}
              className="mt-3 text-sm font-medium text-gray-600 hover:text-indigo-600"
            >
              Back to interviews
            </button>
          </div>
        </main>
      </div>
    );
  }

  // Quiz report
  if (interviewType === "quiz" && quizResult) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />

        <main className="ml-56 min-w-0 flex-1">
          <Topbar />
          <QuizResultView result={quizResult} navigate={navigate} />
        </main>
      </div>
    );
  }

  // AI Interview report
  const {
    scores,
    summary,
    strengths = [],
    weaknesses = [],
    topicsToRevise = [],
    bestAnswer,
    weakestAnswer,
    improvementRoadmap = [],
    totalQuestions = 0,
    answeredQuestions,
    evaluatedQuestions = 0,
    unansweredQuestions,
    unevaluatedQuestions,
    completionPercentage,
    createdAt,
  } = report;

  const answeredCount =
    answeredQuestions ??
    (Number(evaluatedQuestions) + Number(unevaluatedQuestions || 0));

  const unansweredCount =
    unansweredQuestions ??
    Math.max(Number(totalQuestions) - Number(answeredCount), 0);

  const unevaluatedCount =
    unevaluatedQuestions ??
    Math.max(Number(answeredCount) - Number(evaluatedQuestions), 0);

  const safeEvaluatedCount = Number(evaluatedQuestions || 0);

  const calculatedCompletion =
    completionPercentage ??
    (totalQuestions > 0
      ? Math.round((safeEvaluatedCount / totalQuestions) * 100)
      : 0);

  const isPartialReport =
    safeEvaluatedCount < Number(totalQuestions);

  const priorityStyles = {
    high: "bg-red-50 text-red-700 border-red-100",
    medium: "bg-amber-50 text-amber-700 border-amber-100",
    low: "bg-green-50 text-green-700 border-green-100",
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="ml-56 min-w-0 flex-1">
        <Topbar />

        <div className="mx-auto w-full max-w-7xl space-y-7 px-4 py-8 sm:px-6 lg:px-8">
          <div>
            <button
              onClick={() => navigate("/interviews")}
              className="mb-5 flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-indigo-600"
            >
              <ArrowLeft size={17} />
              Back to interviews
            </button>

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                  Interview completed
                </span>

                <h1 className="mt-4 text-2xl font-bold text-gray-900 sm:text-3xl">
                  Interview Performance Report
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                  Your performance analysis and personalized improvement plan.
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2 text-sm text-gray-500">
                <Clock size={16} />
                {createdAt
                  ? new Date(createdAt).toLocaleDateString()
                  : "Report generated"}
              </div>
            </div>
          </div>

          {/* Partial report notice */}
          {isPartialReport && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <div className="flex items-start gap-3">
                <AlertCircle
                  className="mt-0.5 shrink-0 text-amber-600"
                  size={21}
                />

                <div className="min-w-0">
                  <h2 className="font-semibold text-amber-900">
                    Partial interview assessment
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-amber-800">
                    This interview was finished before every question
                    received an evaluation. Your report uses only
                    successfully evaluated answers. Unanswered and
                    unevaluated questions have not contributed to your scores.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Scores */}
          <section>
            <div className="mb-4 flex items-center gap-2">
              <Trophy className="text-indigo-600" size={21} />
              <h2 className="text-lg font-bold text-gray-900">
                Performance Overview
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <ScoreCard
                title="Overall Score"
                score={scores?.overall}
                icon={Award}
                color="bg-indigo-50 text-indigo-600"
              />

              <ScoreCard
                title="Technical Score"
                score={scores?.technical}
                icon={Target}
                color="bg-blue-50 text-blue-600"
              />

              <ScoreCard
                title="Communication Score"
                score={scores?.communication}
                icon={MessageSquare}
                color="bg-purple-50 text-purple-600"
              />
            </div>

            {safeEvaluatedCount === 0 && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                No answers could be evaluated. Scores are unavailable
                because there is not enough evaluated evidence to calculate
                a performance assessment.
              </div>
            )}

            {/* Question statistics */}
            <div className="mt-4 rounded-2xl border border-gray-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-gray-900">
                    Interview completion
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    Evaluation progress across all interview questions
                  </p>
                </div>

                <p className="text-lg font-bold text-indigo-600">
                  {safeEvaluatedCount} / {totalQuestions}
                </p>
              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-indigo-600"
                  style={{
                    width: `${Math.min(
                      Math.max(Number(calculatedCompletion) || 0, 0),
                      100
                    )}%`,
                  }}
                />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  {
                    label: "Answered",
                    value: answeredCount,
                    color: "text-blue-600",
                  },
                  {
                    label: "Evaluated",
                    value: safeEvaluatedCount,
                    color: "text-emerald-600",
                  },
                  {
                    label: "Unanswered",
                    value: unansweredCount,
                    color: "text-amber-600",
                  },
                  {
                    label: "Unevaluated",
                    value: unevaluatedCount,
                    color: "text-orange-600",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-gray-50 p-3"
                  >
                    <p className="text-xs text-gray-500">{item.label}</p>
                    <p className={`mt-1 text-xl font-bold ${item.color}`}>
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Summary */}
          <section className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-6">
            <div className="mb-3 flex items-center gap-2">
              <TrendingUp className="text-indigo-600" size={21} />
              <h2 className="font-bold text-gray-900">
                Overall Assessment
              </h2>
            </div>

            <p className="text-sm leading-7 text-gray-700">
              {summary || "No overall assessment is available."}
            </p>
          </section>

          {/* Strengths and weaknesses */}
          <div className="grid gap-5 lg:grid-cols-2">
            <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center gap-2">
                <CheckCircle2 className="text-green-600" size={21} />
                <h2 className="font-bold text-gray-900">Your Strengths</h2>
              </div>

              <div className="space-y-3">
                {strengths.length ? (
                  strengths.map((item, index) => (
                    <div
                      key={index}
                      className="flex gap-3 rounded-xl bg-green-50/70 p-3"
                    >
                      <CheckCircle2
                        size={18}
                        className="mt-0.5 shrink-0 text-green-600"
                      />
                      <p className="text-sm leading-6 text-gray-700">
                        {item}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">
                    No strengths listed.
                  </p>
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center gap-2">
                <Target className="text-amber-600" size={21} />
                <h2 className="font-bold text-gray-900">Areas to Improve</h2>
              </div>

              <div className="space-y-3">
                {weaknesses.length ? (
                  weaknesses.map((item, index) => (
                    <div
                      key={index}
                      className="flex gap-3 rounded-xl bg-amber-50/70 p-3"
                    >
                      <AlertCircle
                        size={18}
                        className="mt-0.5 shrink-0 text-amber-600"
                      />
                      <p className="text-sm leading-6 text-gray-700">
                        {item}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">
                    No major weaknesses identified.
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* Answer analysis */}
          <section>
            <div className="mb-4 flex items-center gap-2">
              <MessageSquare className="text-indigo-600" size={21} />
              <h2 className="text-lg font-bold text-gray-900">
                Answer Analysis
              </h2>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              {[
                { title: "Best Answer", data: bestAnswer, positive: true },
                {
                  title: "Answer to Improve",
                  data: weakestAnswer,
                  positive: false,
                },
              ].map(({ title, data, positive }) => (
                <div
                  key={title}
                  className="min-w-0 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
                >
                  <div className="mb-4 flex items-center gap-2">
                    {positive ? (
                      <Award className="text-green-600" size={21} />
                    ) : (
                      <Lightbulb className="text-amber-600" size={21} />
                    )}
                    <h3 className="font-bold text-gray-900">{title}</h3>
                  </div>

                  {data ? (
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                          Question
                        </p>
                        <p className="mt-2 break-words text-sm font-medium leading-6 text-gray-800">
                          {data.question}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                          Your Answer
                        </p>
                        <p className="mt-2 whitespace-pre-wrap break-words rounded-xl bg-gray-50 p-3 text-sm leading-6 text-gray-700">
                          {data.answer}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                          Feedback
                        </p>
                        <p className="mt-2 break-words text-sm leading-6 text-gray-700">
                          {data.feedback}
                        </p>
                      </div>

                      <div className="rounded-xl bg-indigo-50 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                          Suggested Improvement
                        </p>
                        <p className="mt-2 break-words text-sm leading-6 text-gray-700">
                          {data.suggestedImprovement ||
                            "No additional suggestion."}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">
                      No answer analysis available.
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Topics */}
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-2">
              <BookOpen className="text-indigo-600" size={21} />
              <h2 className="font-bold text-gray-900">Topics to Revise</h2>
            </div>

            {topicsToRevise.length ? (
              <div className="flex flex-wrap gap-3">
                {topicsToRevise.map((topic, index) => (
                  <span
                    key={index}
                    className="rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                No revision topics suggested.
              </p>
            )}
          </section>

          {/* Roadmap */}
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-2">
              <TrendingUp className="text-indigo-600" size={21} />
              <h2 className="font-bold text-gray-900">
                Personalized Improvement Roadmap
              </h2>
            </div>

            {improvementRoadmap.length ? (
              <div className="space-y-4">
                {improvementRoadmap.map((item, index) => (
                  <div
                    key={index}
                    className="flex flex-col gap-3 rounded-xl border border-gray-100 p-4 sm:flex-row sm:items-start"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-600">
                      {index + 1}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-gray-900">
                          {item.topic}
                        </h3>

                        <span
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${
                            priorityStyles[item.priority] ||
                            priorityStyles.medium
                          }`}
                        >
                          {item.priority} priority
                        </span>
                      </div>

                      <p className="mt-2 break-words text-sm leading-6 text-gray-600">
                        {item.action}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                No improvement roadmap available.
              </p>
            )}
          </section>

          {/* Footer */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl bg-gray-900 p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-bold text-white">
                Ready for your next interview?
              </h2>

              <p className="mt-1 text-sm text-gray-400">
                Apply what you learned and keep improving.
              </p>
            </div>

            <button
              onClick={() => navigate("/interviews/new")}
              className="rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
            >
              Start New Interview
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default InterviewReport;
