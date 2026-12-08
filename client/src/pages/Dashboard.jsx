
import { useEffect, useState } from "react";

import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import StatCard from "../components/dashboard/StatCard";
import QuickActions from "../components/dashboard/QuickActions";
import RecentInterviews from "../components/dashboard/RecentInterviews";

import { getUserInterviews } from "../services/interview.service";
import { useAuth } from "../context/AuthContext";

import {
  ClipboardList,
  CheckCircle2,
  Clock3,
  Target,
} from "lucide-react";

function Dashboard() {
  const { user } = useAuth();

  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchInterviews = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getUserInterviews();

        setInterviews(
          Array.isArray(response.data) ? response.data : []
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load your interviews."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInterviews();
  }, []);

  const totalInterviews = interviews.length;

  const completedInterviews = interviews.filter(
    (interview) => interview.status === "completed"
  ).length;

  const inProgressInterviews = interviews.filter(
    (interview) => interview.status === "in-progress"
  ).length;

  // Calculate one percentage score per completed session.
  const sessionScores = interviews
    .filter((interview) => interview.status === "completed")
    .map((interview) => {
      // Quiz score is already a percentage.
      if (interview.interviewType === "quiz") {
        const percentage = interview.quizResult?.percentage;
        const evaluatedAt = interview.quizResult?.evaluatedAt;

        if (
          evaluatedAt &&
          typeof percentage === "number" &&
          Number.isFinite(percentage) &&
          percentage >= 0 &&
          percentage <= 100
        ) {
          return percentage;
        }

        return null;
      }

      // AI interview scores are on a 0–10 scale.
      if (interview.interviewType === "interview") {
        const evaluatedQuestions = (
          interview.questions || []
        ).filter((question) => {
          const score = question.answerEvaluation?.overallScore;

          return (
            question.evaluationStatus === "evaluated" &&
            typeof score === "number" &&
            Number.isFinite(score) &&
            score >= 0 &&
            score <= 10
          );
        });

        if (evaluatedQuestions.length === 0) {
          return null;
        }

        const totalScore = evaluatedQuestions.reduce(
          (sum, question) =>
            sum + question.answerEvaluation.overallScore,
          0
        );

        const averageOutOfTen =
          totalScore / evaluatedQuestions.length;

        return averageOutOfTen * 10;
      }

      return null;
    })
    .filter((score) => score !== null);

  const averageScore =
    sessionScores.length > 0
      ? (
          sessionScores.reduce((sum, score) => sum + score, 0) /
          sessionScores.length
        ).toFixed(1)
      : null;

  const stats = [
    {
      title: "Total Interviews",
      value: totalInterviews,
      description: "All your interview sessions",
      icon: ClipboardList,
      color: "blue",
    },
    {
      title: "Completed",
      value: completedInterviews,
      description: "Successfully completed",
      icon: CheckCircle2,
      color: "green",
    },
    {
      title: "In Progress",
      value: inProgressInterviews,
      description: "Continue your practice",
      icon: Clock3,
      color: "amber",
    },
    {
      title: "Average Score",
      value:
        averageScore !== null
          ? `${averageScore}%`
          : "—",
      description:
        sessionScores.length > 0
          ? `Based on ${sessionScores.length} evaluated session${sessionScores.length === 1 ? "" : "s"}`
          : "Complete an evaluated interview or quiz",
      icon: Target,
      color: "purple",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FD]">
      <Sidebar />

      <div className="ml-64">
        <Topbar />

        <main className="p-8">
          <div className="mb-8">
            <p className="text-sm font-medium text-indigo-600">
              Welcome back!
            </p>

            <h1 className="mt-1 text-3xl font-bold text-slate-800">
              Hello, {user?.fullName || "there"} 👋
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Here's an overview of your interview preparation.
            </p>
          </div>

          {error && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <StatCard
                key={stat.title}
                {...stat}
                value={loading ? "..." : stat.value}
              />
            ))}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2">
              {loading ? (
                <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
                  Loading your interviews...
                </div>
              ) : (
                <RecentInterviews interviews={interviews} />
              )}
            </div>

            <div>
              <QuickActions />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
