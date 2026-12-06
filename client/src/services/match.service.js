
import api from "./api";

export const createMatch = async (resumeId, jobDescriptionId) => {
  const response = await api.post("/matches", {
    resumeId,
    jobDescriptionId,
  });

  return response.data;
};

export const getUserMatchReports = async () => {
  const response = await api.get("/matches");
  return response.data;
};

export const getMatchReportById = async (reportId) => {
  const response = await api.get(`/matches/${reportId}`);
  return response.data;
};
