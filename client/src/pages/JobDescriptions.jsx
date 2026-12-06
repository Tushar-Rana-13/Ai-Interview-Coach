
import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  Plus,
  Sparkles,
  Loader2,
  Building2,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";

import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";

import {
  createJobDescription,
  getUserJobDescriptions,
} from "../services/jobDescription.service";

function JobDescriptions() {
  const [jobDescriptions, setJobDescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    jobTitle: "",
    companyName: "",
    description: "",
  });

  const fetchJobDescriptions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getUserJobDescriptions();

      setJobDescriptions(response.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load job descriptions."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobDescriptions();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.jobTitle.trim() || !formData.description.trim()) {
      setError("Job title and job description are required.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const response = await createJobDescription({
        jobTitle: formData.jobTitle.trim(),
        companyName: formData.companyName.trim(),
        description: formData.description.trim(),
      });

      setJobDescriptions((prev) => [
        response.data,
        ...prev,
      ]);

      setFormData({
        jobTitle: "",
        companyName: "",
        description: "",
      });

      setShowForm(false);
      setSuccess("Job description analyzed successfully.");

    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to analyze job description. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getExperienceLabel = (level) => {
    if (!level || level === "unknown") return "Not specified";

    return level
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <main className="ml-64">
        <Topbar />

        <div className="p-8">

          {/* Page Header */}
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-sm font-medium text-indigo-600">
                Career Preparation
              </p>

              <h1 className="text-2xl font-bold text-slate-900">
                Job Descriptions
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Analyze job requirements and prepare for targeted interviews.
              </p>
            </div>

            <button
              onClick={() => {
                setShowForm((prev) => !prev);
                setError("");
                setSuccess("");
              }}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              {showForm ? <X size={18} /> : <Plus size={18} />}
              {showForm ? "Close Form" : "Add Job Description"}
            </button>
          </div>

          {/* Notifications */}
          {error && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700">
              <CheckCircle2 size={18} />
              {success}
            </div>
          )}

          {/* Add Job Description Form */}
          {showForm && (
            <div className="mb-8 rounded-2xl border border-slate-100 bg-white p-7 shadow-sm">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                  <Sparkles size={22} />
                </div>

                <div>
                  <h2 className="font-semibold text-slate-900">
                    Analyze a Job Description
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Our AI will extract skills, responsibilities, and experience requirements.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Job Title *
                    </label>

                    <input
                      type="text"
                      name="jobTitle"
                      value={formData.jobTitle}
                      onChange={handleChange}
                      placeholder="e.g. Frontend Developer Intern"
                      required
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Company Name
                    </label>

                    <input
                      type="text"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleChange}
                      placeholder="e.g. Google"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Job Description *
                  </label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Paste the complete job description here..."
                    rows={9}
                    required
                    className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />

                  <p className="mt-2 text-xs text-slate-400">
                    Maximum 30,000 characters.
                  </p>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles size={18} />
                        Analyze with AI
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Job Description List */}
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Your Job Descriptions
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {jobDescriptions.length} saved job descriptions
              </p>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center rounded-2xl border border-slate-100 bg-white py-20">
              <Loader2 className="animate-spin text-indigo-600" size={28} />
            </div>
          ) : jobDescriptions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <BriefcaseBusiness size={26} />
              </div>

              <h3 className="font-semibold text-slate-900">
                No job descriptions yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                Add a job description to identify important skills and prepare for interviews tailored to your target role.
              </p>

              <button
                onClick={() => setShowForm(true)}
                className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Add Your First Job
              </button>
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {jobDescriptions.map((job) => {
                const extracted = job.extractedData || {};

                return (
                  <div
                    key={job._id}
                    className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900">
                          {job.jobTitle}
                        </h3>

                        <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                          <Building2 size={15} />
                          {job.companyName || "Company not specified"}
                        </div>
                      </div>

                      <span className="shrink-0 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                        {job.analysisStatus === "completed"
                          ? "Analyzed"
                          : job.analysisStatus}
                      </span>
                    </div>

                    <div className="mt-5 flex items-center gap-2 text-xs text-slate-400">
                      <CalendarDays size={14} />
                      {new Date(job.createdAt).toLocaleDateString()}
                    </div>

                    <div className="mt-5 border-t border-slate-100 pt-5">
                      <div className="mb-3 flex items-center justify-between">
                        <h4 className="text-sm font-semibold text-slate-800">
                          Extracted Skills
                        </h4>

                        <span className="text-xs text-slate-400">
                          {extracted.requiredSkills?.length || 0} required
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {(extracted.requiredSkills || [])
                          .slice(0, 8)
                          .map((skill, index) => (
                            <span
                              key={`${skill}-${index}`}
                              className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700"
                            >
                              {skill}
                            </span>
                          ))}

                        {!extracted.requiredSkills?.length && (
                          <span className="text-xs text-slate-400">
                            No required skills extracted.
                          </span>
                        )}
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                        <div>
                          <p className="text-xs text-slate-400">
                            Experience Level
                          </p>

                          <p className="mt-1 text-sm font-medium text-slate-700">
                            {getExperienceLabel(extracted.experienceLevel)}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-xs text-slate-400">
                            Preferred Skills
                          </p>

                          <p className="mt-1 text-sm font-medium text-slate-700">
                            {extracted.preferredSkills?.length || 0} skills
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default JobDescriptions;
