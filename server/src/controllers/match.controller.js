
import mongoose from "mongoose";

import {
  createResumeJobMatch,
  getUserMatchReports,
  getMatchReportById,
} from "../services/match.service.js";

// Generate a new match report
export const createMatchController = async (req, res, next) => {
  try {
    const { resumeId, jobDescriptionId } = req.body;

    if (!resumeId || !jobDescriptionId) {
      return res.status(400).json({
        success: false,
        message: "Resume ID and job description ID are required.",
      });
    }

    if (
      !mongoose.isValidObjectId(resumeId) ||
      !mongoose.isValidObjectId(jobDescriptionId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid resume ID or job description ID.",
      });
    }

    const matchReport = await createResumeJobMatch(
      req.user._id,
      resumeId,
      jobDescriptionId
    );

    return res.status(201).json({
      success: true,
      message: "Resume-job match generated successfully.",
      data: matchReport,
    });
  } catch (error) {
    next(error);
  }
};

// Get all match reports belonging to the logged-in user
export const getUserMatchReportsController = async (
  req,
  res,
  next
) => {
  try {
    const reports = await getUserMatchReports(req.user._id);

    return res.status(200).json({
      success: true,
      count: reports.length,
      data: reports,
    });
  } catch (error) {
    next(error);
  }
};

// Get a particular match report
export const getMatchReportByIdController = async (
  req,
  res,
  next
) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid match report ID.",
      });
    }

    const report = await getMatchReportById(
      req.user._id,
      req.params.id
    );

    return res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};
