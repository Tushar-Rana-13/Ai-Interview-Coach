
import express from "express";

import { createInterviewController , getUserInterviewsController , getInterviewByIdController , startInterviewController , completeInterviewController , addQuestionsController , submitAnswerController ,  getInterviewQuestionsController , evaluateQuizController , getQuizResultController } from "../controllers/interview.controller.js";
import {
  getInterviewHistoryController,
} from "../controllers/interviewHistory.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

// Create a new interview session
// Create interview
router.post("/", authMiddleware, createInterviewController);

// Get all interviews
router.get("/", authMiddleware, getUserInterviewsController);

// Get questions for a specific interview
router.get("/:id/questions", authMiddleware, getInterviewQuestionsController);

// Add questions
router.post("/:id/questions", authMiddleware, addQuestionsController);

// Submit answer
router.patch("/:id/questions/:questionId/answer", authMiddleware, submitAnswerController);

// Start interview
router.patch("/:id/start", authMiddleware, startInterviewController);

// Complete interview
router.patch("/:id/complete", authMiddleware, completeInterviewController);

router.post(
  "/:id/evaluate",
  authMiddleware,
  evaluateQuizController
);

router.get("/:id/result", authMiddleware, getQuizResultController);

router.get("/history", authMiddleware, getInterviewHistoryController);

// Get interview by ID (keep last)
router.get("/:id", authMiddleware, getInterviewByIdController);


export default router;
