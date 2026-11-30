
import InterviewReport from "../models/interviewReport.model.js";

export const createInterviewReport = async (
  userId,
  interviewId,
  reportData
) => {
  const existingReport = await InterviewReport.findOne({
    interview: interviewId,
  });

  if (existingReport) {
    throw new Error("Report already exists for this interview.");
  }

  const report = await InterviewReport.create({
    user: userId,
    interview: interviewId,
    ...reportData,
  });

  return report;
};

export const getInterviewReport = async (
  interviewId,
  userId
) => {
  return await InterviewReport.findOne({
    interview: interviewId,
    user: userId,
  });
};
