
import Resume from "../models/resume.model.js";

import { extractResumeText } from "../services/resume.service.js";
import { analyzeResumeWithAI } from "../services/resume.ai.service.js";

export const uploadResumeController = async (req, res, next) => {
  try {
    // 1. Extract text from uploaded PDF/DOCX
    const extracted = await extractResumeText(req.file);

    // 2. Analyze extracted text using Gemini
    const parsedData = await analyzeResumeWithAI(extracted.text);

    // 3. Save structured candidate profile in MongoDB
    const resume = await Resume.create({
      user: req.user._id,
      originalFileName: extracted.originalFileName,
      parsedData,
      analysisStatus: "completed",
    });

    // 4. Return the analyzed profile
    return res.status(201).json({
      success: true,
      message: "Resume analyzed and profile saved successfully.",
      data: {
        resumeId: resume._id,
        originalFileName: resume.originalFileName,
        analysisStatus: resume.analysisStatus,
        parsedData: resume.parsedData,
        createdAt: resume.createdAt,
      },
    });
  } catch (error) {
    console.error("Resume analysis error:", error.message);
    next(error);
  }
};

export const getUserResumesController = async (req, res, next) => {
  try {
    const resumes = await Resume.find({
      user: req.user._id,
    })
      .select("-__v")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: resumes.length,
      data: resumes,
    });
  } catch (error) {
    next(error);
  }
};