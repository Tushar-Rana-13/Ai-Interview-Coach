
import mongoose from "mongoose";

const matchReportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      required: true,
    },

    jobDescription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobDescription",
      required: true,
    },

    matchScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: null,
    },

    matchingSkills: {
      type: [String],
      default: [],
    },

    missingSkills: {
      type: [String],
      default: [],
    },

    additionalSkills: {
      type: [String],
      default: [],
    },

    skillAnalysis: [
      {
        skill: {
          type: String,
          required: true,
        },

        status: {
          type: String,
          enum: ["matched", "missing", "partial"],
          required: true,
        },

        evidence: {
          type: String,
          default: "",
        },
        category: {
          type: String,
          enum: ["required", "preferred"],
          required: true,
        },
      },
    ],

    strengths: {
      type: [String],
      default: [],
    },

    improvementAreas: {
      type: [String],
      default: [],
    },

    recommendations: {
      type: [String],
      default: [],
    },

    summary: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

matchReportSchema.index({
  user: 1,
  resume: 1,
  jobDescription: 1,
});

const MatchReport = mongoose.model(
  "MatchReport",
  matchReportSchema
);

export default MatchReport;
