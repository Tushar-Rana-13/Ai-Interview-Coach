
import { ArrowUpRight, Clock3 } from "lucide-react";
import { useNavigate } from "react-router-dom";

function RecentInterviews({ interviews = [] }) {
  const navigate = useNavigate();

  const recentInterviews = [...interviews]
    .sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    )
    .slice(0, 3);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "completed":
        return "bg-emerald-50 text-emerald-600";

      case "in-progress":
        return "bg-amber-50 text-amber-600";

      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-800">
            Recent Interviews
          </h3>

          <p className="mt-1 text-sm text-slate-400">
            Your latest practice sessions.
          </p>
        </div>

        <button
          onClick={() => navigate("/interviews")}
          className="flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
        >
          View all <ArrowUpRight size={16} />
        </button>
      </div>

      <div className="mt-6 space-y-3">
        {recentInterviews.length === 0 ? (
          <div className="rounded-xl bg-slate-50 p-8 text-center">
            <p className="font-medium text-slate-600">
              No interviews yet
            </p>

            <p className="mt-1 text-sm text-slate-400">
              Start your first AI interview to see it here.
            </p>
          </div>
        ) : (
          recentInterviews.map((interview) => (
            <div
              key={interview._id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-50/70 p-4"
            >
              <div>
                <h4 className="font-semibold capitalize text-slate-800">
                  {interview.interviewType} Practice
                </h4>

                <p className="mt-1 text-xs capitalize text-slate-400">
                  {interview.difficulty} Difficulty · {interview.duration} min
                </p>

                <p className="mt-2 flex items-center gap-1 text-xs text-slate-400">
                  <Clock3 size={13} />
                  {formatDate(interview.createdAt)}
                </p>
              </div>

              <div className="text-right">
                <p className="font-bold text-slate-800">
                  {interview.questions?.length || 0} Questions
                </p>

                <span
                  className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(interview.status)}`}
                >
                  {formatStatus(interview.status)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default RecentInterviews;
