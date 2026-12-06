
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  CalendarDays,
  ClipboardList,
  CheckCircle2,
  Sparkles,
  Loader2,
  ChevronRight,
  Trophy,
  Flag,
} from "lucide-react";

import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";

import {
  getInterviewById,
  startInterview,
  submitInterviewAnswer,
  evaluateInterviewAnswer,
  getAdaptiveInterviewDecision,
  completeInterview,
  evaluateQuiz,
} from "../services/interview.service";

function InterviewDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [answer, setAnswer] = useState("");
  const [selectedOption, setSelectedOption] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [starting, setStarting] = useState(false);
  const [completing, setCompleting] = useState(false);

  const [evaluation, setEvaluation] = useState(null);
  const [adaptiveDecision, setAdaptiveDecision] = useState(null);
  const [actionError, setActionError] = useState("");

  const fetchInterview = async () => {
    try {
      setError("");

      const response = await getInterviewById(id);
      setInterview(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load interview details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterview();
  }, [id]);

  const questions = interview?.questions || [];

  const isQuiz = interview?.interviewType === "quiz";

  const isQuestionComplete = (question) => {
    const hasAnswer = Boolean(question.userAnswer?.trim());

    if (!hasAnswer) return false;

    if (question.questionType === "mcq") return true;

    return (
      question.evaluationStatus === "evaluated" &&
      Boolean(question.answerEvaluation)
    );
  };

  const currentIndex = useMemo(() => {
    return questions.findIndex(
      (question) => !isQuestionComplete(question)
    );
  }, [questions]);

  const currentQuestion =
    currentIndex >= 0 ? questions[currentIndex] : null;

  const answeredCount = questions.filter((question) =>
    Boolean(question.userAnswer?.trim())
  ).length;

  const evaluatedCount = questions.filter(
    (question) =>
      Boolean(question.userAnswer?.trim()) &&
      question.evaluationStatus === "evaluated" &&
      Boolean(question.answerEvaluation)
  ).length;

  const unansweredCount = questions.length - answeredCount;
  const unevaluatedCount = answeredCount - evaluatedCount;

  const completedCount = questions.filter(isQuestionComplete).length;

  const progress =
    questions.length > 0
      ? Math.round((completedCount / questions.length) * 100)
      : 0;

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const handleStartInterview = async () => {
    try {
      setStarting(true);
      setActionError("");

      await startInterview(id);
      await fetchInterview();
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          "Unable to start the interview."
      );
    } finally {
      setStarting(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!currentQuestion) return;

    const questionType = currentQuestion.questionType;

    const finalAnswer =
      questionType === "mcq" ? selectedOption : answer.trim();

    if (!finalAnswer) {
      setActionError("Please provide an answer before continuing.");
      return;
    }

    try {
      setSubmitting(true);
      setActionError("");
      setEvaluation(null);
      setAdaptiveDecision(null);

      // Step 1: Save the candidate's answer.
      await submitInterviewAnswer(
        id,
        currentQuestion._id,
        finalAnswer
      );

      if (questionType === "mcq") {
        await fetchInterview();
        setAnswer("");
        setSelectedOption("");
        return;
      }

      // Step 2: Evaluate the submitted answer using AI.
      const evaluationResponse = await evaluateInterviewAnswer(
        id,
        currentQuestion._id
      );

      const evaluationData =
        evaluationResponse?.data?.evaluation;

      setEvaluation(evaluationData || null);

      // Step 3: Ask the adaptive engine what should happen next.
      const decisionResponse = await getAdaptiveInterviewDecision(
        id,
        currentQuestion._id
      );

      setAdaptiveDecision(decisionResponse?.data || null);

      // Step 4: Refresh in case a follow-up was generated.
      await fetchInterview();

      setAnswer("");
      setSelectedOption("");
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          "Unable to submit or evaluate your answer."
      );

      // Refresh in case the answer was saved before evaluation failed.
      await fetchInterview();
    } finally {
      setSubmitting(false);
    }
  };

  // Handles completion for both quiz and AI interview sessions.
  const handleCompleteInterview = async () => {
    if (submitting || completing) return;

    const confirmationMessage = isQuiz
      ? "Are you sure you want to submit this quiz? You must answer all questions before the quiz can be evaluated."
      : "Are you sure you want to finish this interview now? You can generate a report using the answers submitted so far. Unanswered questions will not contribute to your scores.";

    const confirmed = window.confirm(confirmationMessage);

    if (!confirmed) return;

    try {
      setCompleting(true);
      setActionError("");

      if (isQuiz) {
        // Quiz sessions must be evaluated, not generically completed.
        await evaluateQuiz(id);

        // The report page handles the quiz result.
        navigate(`/interviews/${id}/report`);
        return;
      }

      // AI interview sessions use the normal completion workflow.
      await completeInterview(id);

      // The report page generates the final AI interview report.
      navigate(`/interviews/${id}/report`);
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          (isQuiz
            ? "Unable to evaluate the quiz."
            : "Unable to complete the interview.")
      );
    } finally {
      setCompleting(false);
    }
  };

  const statusStyles = {
    completed: "bg-emerald-50 text-emerald-700",
    "in-progress": "bg-amber-50 text-amber-700",
    pending: "bg-slate-100 text-slate-600",
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <main className="ml-64 min-h-screen">
        <Topbar />

        <div className="p-8">
          <button
            onClick={() => navigate("/interviews")}
            className="mb-6 flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"
          >
            <ArrowLeft size={17} />
            Back to Interview History
          </button>

          {loading ? (
            <div className="rounded-2xl border border-slate-100 bg-white p-10 text-center text-slate-500">
              Loading interview...
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-100 bg-white p-8 text-center">
              <p className="font-medium text-red-600">{error}</p>

              <button
                onClick={() => navigate("/interviews")}
                className="mt-4 text-sm font-semibold text-indigo-600"
              >
                Return to Interview History
              </button>
            </div>
          ) : interview ? (
            <>
              {/* Interview information */}
              <div className="mb-6 rounded-2xl border border-slate-100 bg-white p-7 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="mb-2 text-sm font-medium text-indigo-600">
                      {isQuiz ? "Quiz Workspace" : "AI Interview Workspace"}
                    </p>

                    <h1 className="text-2xl font-bold capitalize text-slate-900">
                      {interview.interviewType || "Practice Interview"}
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                      {isQuiz
                        ? "Answer the quiz questions and submit to see your results."
                        : "Answer questions and receive AI-powered feedback. You can finish whenever you want."}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                      statusStyles[interview.status] ||
                      "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {interview.status}
                  </span>
                </div>

                <div className="mt-7 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="flex items-center gap-3">
                    <Clock className="text-indigo-500" size={20} />
                    <div>
                      <p className="text-xs text-slate-400">Duration</p>
                      <p className="font-semibold text-slate-800">
                        {interview.duration ?? "—"} minutes
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <ClipboardList className="text-violet-500" size={20} />
                    <div>
                      <p className="text-xs text-slate-400">Questions</p>
                      <p className="font-semibold text-slate-800">
                        {questions.length}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <CalendarDays className="text-emerald-500" size={20} />
                    <div>
                      <p className="text-xs text-slate-400">Created</p>
                      <p className="font-semibold text-slate-800">
                        {formatDate(interview.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Difficulty</p>
                    <p className="mt-1 font-semibold capitalize text-slate-800">
                      {interview.difficulty || "Not specified"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Progress */}
              {interview.status !== "pending" && (
                <div className="mb-6 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h2 className="font-semibold text-slate-800">
                        {isQuiz ? "Quiz Progress" : "Interview Progress"}
                      </h2>

                      <p className="mt-1 text-xs text-slate-500">
                        {completedCount} of {questions.length} questions completed
                      </p>
                    </div>

                    <span className="font-bold text-indigo-600">
                      {progress}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all"
                      style={{ width: `${progress}%` }}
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
                        value: evaluatedCount,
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
                        className="rounded-xl bg-slate-50 p-3"
                      >
                        <p className="text-xs text-slate-500">
                          {item.label}
                        </p>
                        <p className={`mt-1 text-xl font-bold ${item.color}`}>
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action error */}
              {actionError && (
                <div className="mb-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                  {actionError}
                </div>
              )}

              {/* Pending interview */}
              {interview.status === "pending" && (
                <div className="rounded-2xl border border-slate-100 bg-white p-10 text-center shadow-sm">
                  <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50">
                    <Sparkles size={30} className="text-indigo-600" />
                  </div>

                  <h2 className="text-xl font-bold text-slate-900">
                    Ready to begin?
                  </h2>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
                    Your questions are ready. Start when you're comfortable,
                    and answer each question in your own words.
                  </p>

                  <button
                    onClick={handleStartInterview}
                    disabled={starting}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {starting ? (
                      <>
                        <Loader2 size={17} className="animate-spin" />
                        Starting...
                      </>
                    ) : (
                      <>
                        Start {isQuiz ? "Quiz" : "Interview"}
                        <ChevronRight size={17} />
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Active interview */}
              {interview.status === "in-progress" && (
                <>
                  {/* Finish panel */}
                  <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-amber-100 bg-amber-50/70 p-5 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                      <div className="rounded-xl bg-white p-2">
                        <Flag className="text-amber-600" size={20} />
                      </div>

                      <div>
                        <h3 className="font-semibold text-slate-900">
                          {isQuiz
                            ? "Ready to submit your quiz?"
                            : "Want to finish your interview?"}
                        </h3>

                        <p className="mt-1 text-sm text-slate-600">
                          {isQuiz
                            ? "Submit your answers to calculate your quiz score. All questions must be answered."
                            : "You can finish at any time. Your report will use the answers submitted so far."}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={handleCompleteInterview}
                      disabled={
                        completing ||
                        submitting ||
                        (isQuiz && unansweredCount > 0)
                      }
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {completing ? (
                        <>
                          <Loader2 size={17} className="animate-spin" />
                          {isQuiz ? "Evaluating..." : "Finishing..."}
                        </>
                      ) : (
                        <>
                          {isQuiz ? "Submit Quiz" : "Finish Interview"}
                          <CheckCircle2 size={17} />
                        </>
                      )}
                    </button>
                  </div>

                  {/* Latest AI evaluation */}
                  {evaluation && (
                    <div className="mb-6 rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm">
                      <div className="mb-5 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50">
                          <Sparkles className="text-indigo-600" size={20} />
                        </div>

                        <div>
                          <h2 className="font-bold text-slate-900">
                            AI Answer Evaluation
                          </h2>
                          <p className="text-xs text-slate-500">
                            Feedback on your previous answer
                          </p>
                        </div>

                        <div className="ml-auto text-right">
                          <p className="text-2xl font-bold text-indigo-600">
                            {evaluation.overallScore ?? "—"}
                          </p>
                          <p className="text-xs text-slate-400">
                            Overall score
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {[
                          {
                            label: "Technical Accuracy",
                            data: evaluation.technicalAccuracy,
                          },
                          {
                            label: "Completeness",
                            data: evaluation.completeness,
                          },
                          {
                            label: "Clarity",
                            data: evaluation.clarity,
                          },
                          {
                            label: "Depth",
                            data: evaluation.depth,
                          },
                        ].map((item) => (
                          <div
                            key={item.label}
                            className="rounded-xl border border-gray-200 p-4"
                          >
                            <div className="mb-2 flex items-center justify-between">
                              <h4 className="font-medium text-gray-800">
                                {item.label}
                              </h4>

                              <span className="font-semibold text-indigo-600">
                                {item.data?.score ?? "—"}/10
                              </span>
                            </div>

                            <p className="text-sm text-gray-600">
                              {item.data?.evidence ||
                                "No evaluation evidence available."}
                            </p>
                          </div>
                        ))}
                      </div>

                      {evaluation.feedback && (
                        <div className="mt-5">
                          <h3 className="mb-2 text-sm font-semibold text-slate-800">
                            Feedback
                          </h3>

                          <p className="text-sm leading-relaxed text-slate-600">
                            {evaluation.feedback}
                          </p>
                        </div>
                      )}

                      <div className="mt-5 grid gap-5 sm:grid-cols-2">
                        {evaluation.strengths?.length > 0 && (
                          <div>
                            <h3 className="mb-2 text-sm font-semibold text-emerald-700">
                              Strengths
                            </h3>

                            <ul className="space-y-2">
                              {evaluation.strengths.map((item, index) => (
                                <li
                                  key={index}
                                  className="flex gap-2 text-sm text-slate-600"
                                >
                                  <CheckCircle2
                                    size={16}
                                    className="mt-0.5 shrink-0 text-emerald-500"
                                  />
                                  {item}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {evaluation.improvements?.length > 0 && (
                          <div>
                            <h3 className="mb-2 text-sm font-semibold text-amber-700">
                              Areas to Improve
                            </h3>

                            <ul className="space-y-2">
                              {evaluation.improvements.map((item, index) => (
                                <li
                                  key={index}
                                  className="flex gap-2 text-sm text-slate-600"
                                >
                                  <ChevronRight
                                    size={16}
                                    className="mt-0.5 shrink-0 text-amber-500"
                                  />
                                  {item}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      {adaptiveDecision?.decision && (
                        <div className="mt-5 rounded-xl bg-indigo-50 p-4">
                          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                            Adaptive Interview Decision
                          </p>

                          <p className="mt-1 font-semibold capitalize text-slate-800">
                            {adaptiveDecision.decision.action?.replaceAll(
                              "-",
                              " "
                            )}
                          </p>

                          <p className="mt-1 text-sm text-slate-600">
                            {adaptiveDecision.decision.reasoning}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Current question */}
                  {currentQuestion ? (
                    <div className="rounded-2xl border border-slate-100 bg-white p-7 shadow-sm">
                      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-indigo-600">
                          Question {currentIndex + 1} of {questions.length}
                        </span>

                        <div className="flex gap-2">
                          {currentQuestion.isFollowUp && (
                            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                              Follow-up
                            </span>
                          )}

                          {currentQuestion.topic && (
                            <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700">
                              {currentQuestion.topic}
                            </span>
                          )}

                          {currentQuestion.difficulty && (
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-600">
                              {currentQuestion.difficulty}
                            </span>
                          )}
                        </div>
                      </div>

                      <h2 className="text-xl font-bold leading-relaxed text-slate-900">
                        {currentQuestion.questionText}
                      </h2>

                      <p className="mt-3 text-xs capitalize text-slate-400">
                        Type: {currentQuestion.questionType || "Open-ended"}
                      </p>

                      {currentQuestion.questionType === "mcq" ? (
                        <div className="mt-7 space-y-3">
                          {currentQuestion.options?.map((option, index) => (
                            <button
                              key={index}
                              onClick={() => setSelectedOption(option)}
                              className={`w-full rounded-xl border p-4 text-left text-sm transition ${
                                selectedOption === option
                                  ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                                  : "border-slate-200 text-slate-700 hover:border-indigo-300"
                              }`}
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="mt-7">
                          <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Your Answer
                          </label>

                          <textarea
                            value={answer}
                            onChange={(event) =>
                              setAnswer(event.target.value)
                            }
                            rows={7}
                            maxLength={5000}
                            placeholder="Explain your approach, reasoning, and relevant examples..."
                            className="w-full resize-y rounded-xl border border-slate-200 p-4 text-sm leading-relaxed text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
                          />

                          <p className="mt-2 text-right text-xs text-slate-400">
                            {answer.length}/5000 characters
                          </p>
                        </div>
                      )}

                      <div className="mt-6 flex justify-end">
                        <button
                          onClick={handleSubmitAnswer}
                          disabled={
                            submitting ||
                            (currentQuestion.questionType === "mcq"
                              ? !selectedOption
                              : !answer.trim())
                          }
                          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {submitting ? (
                            <>
                              <Loader2 size={17} className="animate-spin" />
                              Evaluating Answer...
                            </>
                          ) : (
                            <>
                              Submit Answer
                              <ChevronRight size={17} />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-emerald-100 bg-white p-9 text-center shadow-sm">
                      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
                        <Trophy className="text-emerald-600" size={27} />
                      </div>

                      <h2 className="text-xl font-bold text-slate-900">
                        All questions completed!
                      </h2>

                      <p className="mt-2 text-sm text-slate-500">
                        All available questions have been answered and
                        evaluated. You can finish using the button above.
                      </p>
                    </div>
                  )}
                </>
              )}

              {/* Completed interview */}
              {interview.status === "completed" && (
                <div className="rounded-2xl border border-emerald-100 bg-white p-9 text-center shadow-sm">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
                    <CheckCircle2
                      className="text-emerald-600"
                      size={28}
                    />
                  </div>

                  <h2 className="text-xl font-bold text-slate-900">
                    {isQuiz ? "Quiz Completed" : "Interview Completed"}
                  </h2>

                  <p className="mt-2 text-sm text-slate-500">
                    Your session is finished. View your results below.
                  </p>

                  <div className="mt-5 flex flex-wrap justify-center gap-5 text-sm">
                    <span className="text-slate-600">
                      Answered: <strong>{answeredCount}</strong>
                    </span>
                    <span className="text-slate-600">
                      Evaluated: <strong>{evaluatedCount}</strong>
                    </span>
                    <span className="text-slate-600">
                      Unanswered: <strong>{unansweredCount}</strong>
                    </span>
                  </div>

                  <button
                    onClick={() => navigate(`/interviews/${id}/report`)}
                    className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    View {isQuiz ? "Quiz Results" : "Interview Report"}
                  </button>
                </div>
              )}
            </>
          ) : null}
        </div>
      </main>
    </div>
  );
}

export default InterviewDetails;
