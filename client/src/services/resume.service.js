
import api from "./api";

export const uploadResume = async (file) => {
  const formData = new FormData();
  formData.append("resume", file);

  const response = await api.post("/resumes/upload", formData);
  return response.data;
};

export const getUserResumes = async () => {
  const response = await api.get("/resumes");
  return response.data;
};
