
import express from "express";

import {
  createMatchController,
  getUserMatchReportsController,
  getMatchReportByIdController,
} from "../controllers/match.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", authMiddleware, createMatchController);

router.get("/", authMiddleware, getUserMatchReportsController);

router.get("/:id", authMiddleware, getMatchReportByIdController);

export default router;
