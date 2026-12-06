
import { useEffect, useState } from "react";
import {
  Target,
  FileText,
  BriefcaseBusiness,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Lightbulb,
} from "lucide-react";

import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";

import { getUserResumes } from "../services/resume.service";
import { getUserJobDescriptions } from "../services/jobDescription.service";
import {
  createMatch,
  getUserMatchReports,
} from "../services/match.service";

function MatchAnalysis() {
  const [resumes, setResumes] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [reports, setReports] = useState([]);

  const [selectedResume, setSelectedResume] = useState("");
  const [selectedJob, setSelectedJob] = useState("");

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [resumeResponse, jobResponse, reportResponse] =
          await Promise.all([
            getUserResumes(),
            getUserJobDescriptions(),
            getUserMatchReports(),
          ]);

        const resumeList = resumeResponse.data || [];
        const jobList = jobResponse.data || [];

        setResumes(resumeList);
        setJobs(jobList);
        setReports(reportResponse.data || []);

        const completedResume = resumeList.find(
          (resume) => resume.analysisStatus === "completed"
        );

        const completedJob = jobList.find(
          (job) => job.analysisStatus === "completed"
        );

        if (completedResume) {
          setSelectedResume(completedResume._id);
        }

        if (completedJob) {
          setSelectedJob(completedJob._id);
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Failed to load matching data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleGenerateMatch = async () => {
    if (!selectedResume || !selectedJob) {
      setError("Please select a resume and job description.");
      return;
    }

    try {
      setGenerating(true);
      setError("");
      setResult(null);

      const response = await createMatch(
        selectedResume,
        selectedJob
      );

      setResult(response.data);

      const historyResponse = await getUserMatchReports();
      setReports(historyResponse.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to generate match report."
      );
    } finally {
      setGenerating(false);
    }
  };

  const getStatusStyle = (status) => {
    if (status === "matched") {
      return "bg-green-50 text-green-700";
    }

    if (status === "partial") {
      return "bg-amber-50 text-amber-700";
    }

    return "bg-red-50 text-red-700";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Sidebar />
        <main className="ml-64">
          <Topbar />
          <div className="flex justify-center py-32">
            <Loader2 className="animate-spin text-indigo-600" size={30} />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <main className="ml-64">
        <Topbar />

        <div className="p-8">

          <div className="mb-8">
            <p className="mb-2 text-sm font-medium text-indigo-600">
              AI-Powered Career Insights
            </p>

            <h1 className="text-2xl font-bold text-slate-900">
              Resume–Job Match Analysis
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Discover how well your resume aligns with your target role.
            </p>
          </div>

          {error && (
            <div className="mb-6 flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          {/* Selection Card */}
          <div className="mb-8 rounded-2xl border border-slate-100 bg-white p-7 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <Target size={22} />
              </div>

              <div>
                <h2 className="font-semibold text-slate-900">
                  Select your documents
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Choose a resume and a job description to compare.
                </p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                  <FileText size={17} />
                  Select Resume
                </label>

                <select
                  value={selectedResume}
                  onChange={(e) => setSelectedResume(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="">Choose a resume</option>

                  {resumes
                    .filter((resume) => resume.analysisStatus === "completed")
                    .map((resume) => (
                      <option key={resume._id} value={resume._id}>
                        {resume.originalFileName}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                  <BriefcaseBusiness size={17} />
                  Select Job Description
                </label>

                <select
                  value={selectedJob}
                  onChange={(e) => setSelectedJob(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="">Choose a job description</option>

                  {jobs
                    .filter((job) => job.analysisStatus === "completed")
                    .map((job) => (
                      <option key={job._id} value={job._id}>
                        {job.jobTitle} - {job.companyName || "Company"}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <button
              onClick={handleGenerateMatch}
              disabled={generating || !selectedResume || !selectedJob}
              className="mt-6 flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {generating ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Analyzing Resume...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Generate Match Analysis
                </>
              )}
            </button>
          </div>

          {/* Match Result */}
          {result && (
            <div className="space-y-6">

              <div className="rounded-2xl border border-slate-100 bg-white p-7 shadow-sm">
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                      Match Score
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Based on required skill coverage.
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-4xl font-bold text-indigo-600">
                      {result.matchScore === null
                        ? "N/A"
                        : `${result.matchScore}%`}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Resume–Job Match
                    </p>
                  </div>
                </div>

                <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{
                      width: `${result.matchScore ?? 0}%`,
                    }}
                  />
                </div>
              </div>

              {/* Skill Breakdown */}
              <div className="rounded-2xl border border-slate-100 bg-white p-7 shadow-sm">
                <h2 className="mb-5 font-semibold text-slate-900">
                  Skill Breakdown
                </h2>

                <div className="space-y-4">
                  {result.skillAnalysis?.map((item, index) => (
                    <div
                      key={`${item.skill}-${index}`}
                      className="flex flex-col justify-between gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-slate-800">
                            {item.skill}
                          </p>

                          <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-500">
                            {item.category}
                          </span>
                        </div>

                        <p className="mt-1 text-xs text-slate-500">
                          {item.evidence}
                        </p>
                      </div>
                      <span
                        className={`w-fit rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(item.status)}`}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Strengths and Improvement Areas */}
              <div className="grid gap-5 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <h3 className="mb-4 flex items-center gap-2 font-semibold text-slate-900">
                    <CheckCircle2 className="text-green-600" size={19} />
                    Strengths
                  </h3>

                  {result.strengths?.length ? (
                    <ul className="space-y-3">
                      {result.strengths.map((item, index) => (
                        <li key={index} className="text-sm text-slate-600">
                          • {item}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-400">
                      No strengths identified.
                    </p>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <h3 className="mb-4 flex items-center gap-2 font-semibold text-slate-900">
                    <TrendingUp className="text-amber-600" size={19} />
                    Improvement Areas
                  </h3>

                  {result.improvementAreas?.length ? (
                    <ul className="space-y-3">
                      {result.improvementAreas.map((item, index) => (
                        <li key={index} className="text-sm text-slate-600">
                          • {item}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-400">
                      No improvement areas identified.
                    </p>
                  )}
                </div>
              </div>

              {/* Recommendations */}
              <div className="rounded-2xl border border-slate-100 bg-white p-7 shadow-sm">
                <h2 className="mb-4 flex items-center gap-2 font-semibold text-slate-900">
                  <Lightbulb className="text-indigo-600" size={20} />
                  AI Recommendations
                </h2>

                {result.recommendations?.length ? (
                  <ul className="space-y-3">
                    {result.recommendations.map((item, index) => (
                      <li key={index} className="text-sm text-slate-600">
                        • {item}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-400">
                    No recommendations available.
                  </p>
                )}

                {result.summary && (
                  <div className="mt-6 rounded-xl bg-indigo-50 p-4">
                    <p className="text-sm leading-6 text-indigo-900">
                      {result.summary}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Previous Reports */}
          <div className="mt-10">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">
              Previous Match Reports
            </h2>

            {reports.length === 0 ? (
              <div className="rounded-2xl border border-slate-100 bg-white p-8 text-center text-sm text-slate-500">
                Your previous match reports will appear here.
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white">
                {reports.map((report) => (
                  <div
                    key={report._id}
                    className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 last:border-0 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-medium text-slate-800">
                        {report.jobDescription?.jobTitle || "Job Description"}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {report.resume?.originalFileName || "Resume"} ·{" "}
                        {new Date(report.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <span className="text-lg font-bold text-indigo-600">
                      {report.matchScore}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}

export default MatchAnalysis;
