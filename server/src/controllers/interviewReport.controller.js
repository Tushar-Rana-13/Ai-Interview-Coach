
import mongoose from "mongoose";

import {
  createInterviewReport,
  getInterviewReport,
} from "../services/interviewReport.service.js";

import Interview from "../models/interview.model.js";

export const createInterviewReportController = async (req, res, next) => {
  try {
    const { id: interviewId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(interviewId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID.",
      });
    }

    const interview = await Interview.findOne({
      _id: interviewId,
      user: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    if (interview.status !== "completed") {
      return res.status(400).json({
        success: false,
        message: "Complete the interview before generating a report.",
      });
    }

    const report = await createInterviewReport(
      req.user._id,
      interviewId,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Interview report created successfully.",
      data: report,
    });
  } catch (error) {
    if (error.message === "Report already exists for this interview.") {
      return res.status(409).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};

export const getInterviewReportController = async (req, res, next) => {
  try {
    const { id: interviewId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(interviewId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID.",
      });
    }

    const report = await getInterviewReport(
      interviewId,
      req.user._id
    );

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Interview report not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};
