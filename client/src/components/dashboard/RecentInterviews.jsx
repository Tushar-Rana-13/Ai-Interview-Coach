
import { ArrowUpRight, Clock3 } from "lucide-react";

const interviews = [
  {
    title: "Frontend Developer",
    type: "Technical Interview",
    date: "Today",
    score: "8.4/10",
    status: "Completed",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "JavaScript Fundamentals",
    type: "Technical Interview",
    date: "Yesterday",
    score: "7.8/10",
    status: "Completed",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "Behavioral Practice",
    type: "Behavioral Interview",
    date: "Nov 28",
    score: "In progress",
    status: "In progress",
    color: "bg-amber-50 text-amber-600",
  },
];

function RecentInterviews() {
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

        <button className="flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700">
          View all <ArrowUpRight size={16} />
        </button>
      </div>

      <div className="mt-6 space-y-3">
        {interviews.map((interview) => (
          <div
            key={interview.title}
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-50/70 p-4"
          >
            <div>
              <h4 className="font-semibold text-slate-800">
                {interview.title}
              </h4>

              <p className="mt-1 text-xs text-slate-400">
                {interview.type}
              </p>

              <p className="mt-2 flex items-center gap-1 text-xs text-slate-400">
                <Clock3 size={13} />
                {interview.date}
              </p>
            </div>

            <div className="text-right">
              <p className="font-bold text-slate-800">
                {interview.score}
              </p>

              <span
                className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium ${interview.color}`}
              >
                {interview.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default RecentInterviews;
