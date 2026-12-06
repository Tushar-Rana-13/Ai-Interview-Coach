
import express from "express";

import { uploadResumeController , getUserResumesController } from "../controllers/resume.controller.js";
import { uploadResume } from "../middleware/upload.middleware.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", authMiddleware, getUserResumesController);

router.post(
  "/upload",
  authMiddleware,
  uploadResume,
  uploadResumeController
);

export default router;
