
import { useEffect, useRef, useState } from "react";
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  Loader2,
  Sparkles,
  X,
  RefreshCw,
} from "lucide-react";

import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import {
  uploadResume,
  getUserResumes,
} from "../services/resume.service";
import CandidateProfile from "../components/resume/CandidateProfile";

function Resume() {
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const [error, setError] = useState("");
  const [fetchError, setFetchError] = useState("");

  const [resumeData, setResumeData] = useState(null);
  const [savedResumes, setSavedResumes] = useState([]);

  // Fetch previously uploaded resumes when the page opens
  const fetchResumes = async () => {
    try {
      setFetching(true);
      setFetchError("");

      const response = await getUserResumes();

      const resumes = response.data || [];

      setSavedResumes(resumes);

      // Display the latest successfully analyzed resume
      const latestResume = resumes.find(
        (resume) => resume.analysisStatus === "completed"
      );

      setResumeData(latestResume || null);
    } catch (err) {
      setFetchError(
        err.response?.data?.message ||
          "Unable to load your saved resumes."
      );
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const validateFile = (selectedFile) => {
    if (!selectedFile) return;

    const extension = selectedFile.name
      .split(".")
      .pop()
      .toLowerCase();

    if (!["pdf", "docx"].includes(extension)) {
      setError("Only PDF and DOCX files are allowed.");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5 MB.");
      return;
    }

    setError("");
    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a resume first.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await uploadResume(file);

      // Display the newly analyzed profile immediately
      setResumeData(response.data);

      setFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      // Refresh saved resumes from MongoDB
      await fetchResumes();

    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Resume upload failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);

    const droppedFile = event.dataTransfer.files?.[0];
    validateFile(droppedFile);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FD]">
      <Sidebar />

      <div className="ml-64">
        <Topbar />

        <main className="p-8">
          {/* Page Heading */}
          <div className="mb-8">
            <p className="text-sm font-medium text-indigo-600">
              Candidate Profile
            </p>

            <h1 className="mt-1 text-3xl font-bold text-slate-800">
              Resume Management
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Upload your resume and let AI understand your
              professional background.
            </p>
          </div>

          {/* Saved Resume Information */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-slate-800">
                Your Saved Resumes
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {savedResumes.length} resume
                {savedResumes.length !== 1 ? "s" : ""} saved
              </p>
            </div>

            <button
              onClick={fetchResumes}
              disabled={fetching}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={fetching ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {fetchError && (
            <div className="mb-5 flex items-center justify-between rounded-xl bg-red-50 p-4 text-sm text-red-600">
              <span>{fetchError}</span>

              <button
                onClick={fetchResumes}
                className="font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* Upload Card */}
          <div className="rounded-2xl border border-slate-100 bg-white p-7 shadow-sm">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-slate-800">
                Upload Your Resume
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Supported formats: PDF and DOCX. Maximum size: 5 MB.
              </p>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition ${
                dragging
                  ? "border-indigo-500 bg-indigo-50"
                  : "border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx"
                className="hidden"
                onChange={(e) =>
                  validateFile(e.target.files?.[0])
                }
              />

              <UploadCloud
                size={42}
                className="mx-auto text-indigo-500"
              />

              <h3 className="mt-4 font-semibold text-slate-800">
                Drag and drop your resume here
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Or click to browse files
              </p>

              <span className="mt-4 inline-block rounded-lg bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-600">
                Choose File
              </span>
            </div>

            {file && (
              <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-200 p-4">
                <div className="flex items-center gap-3">
                  <FileText className="text-indigo-500" />

                  <div>
                    <p className="text-sm font-semibold text-slate-700">
                      {file.name}
                    </p>

                    <p className="text-xs text-slate-400">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setFile(null);

                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                  className="text-slate-400 hover:text-red-500"
                  disabled={loading}
                >
                  <X size={19} />
                </button>
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-600">
                {error}
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={!file || loading}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Analyzing Resume...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Upload & Analyze Resume
                </>
              )}
            </button>
          </div>

          {/* Profile Loading */}
          {fetching && !resumeData && (
            <div className="mt-8 flex items-center justify-center rounded-2xl border border-slate-100 bg-white p-10">
              <Loader2
                size={22}
                className="animate-spin text-indigo-600"
              />

              <span className="ml-3 text-sm text-slate-500">
                Loading your saved profile...
              </span>
            </div>
          )}

          {/* Empty State */}
          {!fetching && !resumeData && !fetchError && (
            <div className="mt-8 rounded-2xl border border-slate-100 bg-white p-10 text-center shadow-sm">
              <FileText
                size={42}
                className="mx-auto text-slate-300"
              />

              <h2 className="mt-4 text-lg font-bold text-slate-700">
                No Resume Found
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Upload your first resume to generate your AI candidate profile.
              </p>
            </div>
          )}

          {/* Analysis Result */}
          {resumeData && (
            <div className="mt-8 space-y-6">
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
                <div className="flex items-center gap-3">
                  <CheckCircle2
                    className="text-emerald-600"
                    size={24}
                  />

                  <div>
                    <h2 className="font-bold text-emerald-800">
                      Resume Analyzed Successfully!
                    </h2>

                    <p className="mt-1 text-sm text-emerald-700">
                      {resumeData.originalFileName}
                    </p>
                  </div>
                </div>
              </div>

              <CandidateProfile
                profile={resumeData.parsedData}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default Resume;
