
import JobDescription from "../models/jobDescription.model.js";
import { analyzeJobDescriptionWithAI } from "./jobDescription.ai.service.js";

// Create and analyze a job description
export const createJobDescription = async (
  userId,
  jobData
) => {
  const {
    jobTitle,
    companyName,
    description,
  } = jobData;

  if (!jobTitle?.trim()) {
    throw new Error("Job title is required.");
  }

  if (!description?.trim()) {
    throw new Error("Job description is required.");
  }

  // Analyze the job description using Gemini
  const extractedData =
    await analyzeJobDescriptionWithAI(description);

  // Save the analyzed job description
  const jobDescription = await JobDescription.create({
    user: userId,
    jobTitle: jobTitle.trim(),
    companyName: companyName?.trim() || "",
    description: description.trim(),
    extractedData,
    analysisStatus: "completed",
  });

  return jobDescription;
};

// Get all job descriptions belonging to a user
export const getUserJobDescriptions = async (userId) => {
  const jobDescriptions = await JobDescription.find({
    user: userId,
  })
    .select("-__v")
    .sort({ createdAt: -1 });

  return jobDescriptions;
};

// Get a single job description by ID
export const getJobDescriptionById = async (
  userId,
  jobDescriptionId
) => {
  const jobDescription = await JobDescription.findOne({
    _id: jobDescriptionId,
    user: userId,
  }).select("-__v");

  if (!jobDescription) {
    throw new Error("Job description not found.");
  }

  return jobDescription;
};
