
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  Clock3,
  ClipboardList,
  ArrowUpRight,
  Filter,
} from "lucide-react";

import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import { getUserInterviews } from "../services/interview.service";

function InterviewHistory() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchInterviews = async () => {
      try {
        const response = await getUserInterviews();
        setInterviews(response.data || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load interview history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInterviews();
  }, []);

  const filteredInterviews = useMemo(() => {
    return interviews
      .filter((interview) => {
        const matchesSearch =
          interview.interviewType
            ?.toLowerCase()
            .includes(search.toLowerCase()) ||
          interview.difficulty
            ?.toLowerCase()
            .includes(search.toLowerCase());

        const matchesStatus =
          statusFilter === "all" ||
          interview.status === statusFilter;

        return matchesSearch && matchesStatus;
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt) - new Date(a.createdAt)
      );
  }, [interviews, search, statusFilter]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const statusStyle = {
    completed: "bg-emerald-50 text-emerald-600",
    "in-progress": "bg-amber-50 text-amber-600",
    pending: "bg-slate-100 text-slate-600",
  };

  return (
    <div className="min-h-screen bg-[#F8F9FD]">
      <Sidebar />

      <div className="ml-64">
        <Topbar />

        <main className="p-8">
          <div className="mb-8">
            <p className="text-sm font-medium text-indigo-600">
              Your Progress
            </p>

            <h1 className="mt-1 text-3xl font-bold text-slate-800">
              Interview History
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Review and manage your interview practice sessions.
            </p>
          </div>

          {/* Summary Cards */}
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Total Interviews</p>
              <h2 className="mt-2 text-2xl font-bold text-slate-800">
                {loading ? "..." : interviews.length}
              </h2>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Completed</p>
              <h2 className="mt-2 text-2xl font-bold text-emerald-600">
                {loading
                  ? "..."
                  : interviews.filter(
                      (item) => item.status === "completed"
                    ).length}
              </h2>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">In Progress</p>
              <h2 className="mt-2 text-2xl font-bold text-amber-600">
                {loading
                  ? "..."
                  : interviews.filter(
                      (item) => item.status === "in-progress"
                    ).length}
              </h2>
            </div>
          </div>

          {/* Interview Table */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  All Sessions
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Your complete interview activity.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
                  <Search size={17} className="text-slate-400" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search interviews..."
                    className="w-full text-sm outline-none sm:w-48"
                  />
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
                  <Filter size={16} className="text-slate-400" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-transparent text-sm outline-none"
                  >
                    <option value="all">All Status</option>
                    <option value="completed">Completed</option>
                    <option value="in-progress">In Progress</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>
              </div>
            </div>

            {error && (
              <div className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-600">
                {error}
              </div>
            )}

            {loading ? (
              <div className="py-12 text-center text-sm text-slate-500">
                Loading interview history...
              </div>
            ) : filteredInterviews.length === 0 ? (
              <div className="py-12 text-center">
                <ClipboardList
                  size={38}
                  className="mx-auto text-slate-300"
                />
                <p className="mt-3 font-semibold text-slate-700">
                  No interviews found
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  Try changing your search or filters.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                      <th className="pb-4 font-medium">Interview</th>
                      <th className="pb-4 font-medium">Difficulty</th>
                      <th className="pb-4 font-medium">Duration</th>
                      <th className="pb-4 font-medium">Questions</th>
                      <th className="pb-4 font-medium">Date</th>
                      <th className="pb-4 font-medium">Status</th>
                      <th className="pb-4 font-medium">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredInterviews.map((interview) => (
                      <tr
                        key={interview._id}
                        className="border-b border-slate-50 last:border-0"
                      >
                        <td className="py-5">
                          <p className="font-semibold capitalize text-slate-800">
                            {interview.interviewType} Practice
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            ID: {interview._id.slice(-8)}
                          </p>
                        </td>

                        <td className="py-5 text-sm capitalize text-slate-600">
                          {interview.difficulty}
                        </td>

                        <td className="py-5 text-sm text-slate-600">
                          <span className="flex items-center gap-1">
                            <Clock3 size={14} />
                            {interview.duration} min
                          </span>
                        </td>

                        <td className="py-5 text-sm text-slate-600">
                          {interview.questions?.length || 0}
                        </td>

                        <td className="py-5 text-sm text-slate-600">
                          {formatDate(interview.createdAt)}
                        </td>

                        <td className="py-5">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              statusStyle[interview.status] ||
                              "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {interview.status}
                          </span>
                        </td>

                        {/* View Details Button */}
                        <td className="py-5">
                          <button
                            onClick={() =>
                              navigate(`/interviews/${interview._id}`)
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-100"
                          >
                            View
                            <ArrowUpRight size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default InterviewHistory;
