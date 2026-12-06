
import api from "./api";

// Fetch all interviews
export const getUserInterviews = async () => {
  const response = await api.get("/interviews");
  return response.data;
};

// Fetch interview history
export const getInterviewHistory = async () => {
  const response = await api.get("/interviews/history");
  return response.data;
};

// Fetch one interview
export const getInterviewById = async (interviewId) => {
  const response = await api.get(`/interviews/${interviewId}`);
  return response.data;
};

// Create interview
export const createInterview = async (interviewData) => {
  const response = await api.post("/interviews", interviewData);
  return response.data;
};

// Generate quiz
export const generateQuiz = async (interviewId, questionCount) => {
  const response = await api.post(
    `/interviews/${interviewId}/generate-quiz`,
    { questionCount }
  );

  return response.data;
};

// Generate personalized interview questions
export const generatePersonalizedInterview = async (
  interviewId,
  questionCount = 5,
  matchReportId = null
) => {
  const response = await api.post(
    `/interviews/${interviewId}/generate-questions`,
    { questionCount, matchReportId }
  );

  return response.data;
};

// Start interview
export const startInterview = async (interviewId) => {
  const response = await api.patch(
    `/interviews/${interviewId}/start`
  );

  return response.data;
};

// Submit answer
export const submitInterviewAnswer = async (
  interviewId,
  questionId,
  userAnswer
) => {
  const response = await api.patch(
    `/interviews/${interviewId}/questions/${questionId}/answer`,
    { userAnswer }
  );

  return response.data;
};

// Evaluate interview answer using AI
export const evaluateInterviewAnswer = async (
  interviewId,
  questionId
) => {
  const response = await api.post(
    `/interviews/${interviewId}/questions/${questionId}/evaluate`
  );

  return response.data;
};

// Get adaptive interview decision
export const getAdaptiveInterviewDecision = async (
  interviewId,
  questionId
) => {
  const response = await api.post(
    `/interviews/${interviewId}/questions/${questionId}/adaptive-decision`
  );

  return response.data;
};

// Complete interview
export const completeInterview = async (interviewId) => {
  const response = await api.patch(
    `/interviews/${interviewId}/complete`
  );

  return response.data;
};

// Generate final interview report
export const generateFinalInterviewReport = async (interviewId) => {
  const response = await api.post(
    `/interviews/${interviewId}/report`
  );

  return response.data;
};

// Evaluate quiz
export const evaluateQuiz = async (interviewId) => {
  const response = await api.post(
    `/interviews/${interviewId}/evaluate`
  );

  return response.data;
};

// Get quiz result
export const getQuizResult = async (interviewId) => {
  const response = await api.get(
    `/interviews/${interviewId}/result`
  );

  return response.data;
};
