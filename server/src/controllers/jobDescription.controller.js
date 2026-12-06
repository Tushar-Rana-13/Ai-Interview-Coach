
import {
  createJobDescription,
  getUserJobDescriptions,
  getJobDescriptionById,
} from "../services/jobDescription.service.js";

// Create and analyze a job description
export const createJobDescriptionController = async (
  req,
  res,
  next
) => {
  try {
    const jobDescription = await createJobDescription(
      req.user._id,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Job description analyzed successfully.",
      data: jobDescription,
    });
  } catch (error) {
    next(error);
  }
};

// Get all job descriptions of logged-in user
export const getUserJobDescriptionsController = async (
  req,
  res,
  next
) => {
  try {
    const jobDescriptions = await getUserJobDescriptions(
      req.user._id
    );

    return res.status(200).json({
      success: true,
      count: jobDescriptions.length,
      data: jobDescriptions,
    });
  } catch (error) {
    next(error);
  }
};

// Get a single job description
export const getJobDescriptionByIdController = async (
  req,
  res,
  next
) => {
  try {
    const jobDescription = await getJobDescriptionById(
      req.user._id,
      req.params.id
    );

    return res.status(200).json({
      success: true,
      data: jobDescription,
    });
  } catch (error) {
    next(error);
  }
};
