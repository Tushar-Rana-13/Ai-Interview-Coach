
import express from "express";

import {
  createJobDescriptionController,
  getUserJobDescriptionsController,
  getJobDescriptionByIdController,
} from "../controllers/jobDescription.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

// Create and analyze a job description
router.post(
  "/",
  authMiddleware,
  createJobDescriptionController
);

// Get all job descriptions of logged-in user
router.get(
  "/",
  authMiddleware,
  getUserJobDescriptionsController
);

// Get a specific job description
router.get(
  "/:id",
  authMiddleware,
  getJobDescriptionByIdController
);

export default router;
