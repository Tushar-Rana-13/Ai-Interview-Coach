
import api from "./api";

// Create and analyze a job description
export const createJobDescription = async (jobData) => {
  const response = await api.post(
    "/job-descriptions",
    jobData
  );

  return response.data;
};

// Fetch all saved job descriptions
export const getUserJobDescriptions = async () => {
  const response = await api.get("/job-descriptions");

  return response.data;
};

// Fetch a specific job description
export const getJobDescriptionById = async (jobId) => {
  const response = await api.get(
    `/job-descriptions/${jobId}`
  );

  return response.data;
};
