
import express from "express";

import {
  getInterviewReportController,
} from "../controllers/interviewReport.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/:id", authMiddleware, getInterviewReportController);

export default router;
