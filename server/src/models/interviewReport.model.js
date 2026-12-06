
import mongoose from "mongoose";

const answerHighlightSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
    },
    answer: {
      type: String,
      required: true,
    },
    feedback: {
      type: String,
      required: true,
    },
    suggestedImprovement: {
      type: String,
    },
  },
  { _id: false }
);

const roadmapItemSchema = new mongoose.Schema(
  {
    topic: {
      type: String,
      required: true,
    },
    priority: {
      type: String,
      enum: ["high", "medium", "low"],
      default: "medium",
    },
    action: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

const interviewReportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    interview: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Interview",
      required: true,
      unique: true,
    },

    scores: {
      overall: {
        type: Number,
        min: 0,
        max: 10,
        default: null,
      },
      technical: {
        type: Number,
        min: 0,
        max: 10,
        default: null,
      },
      communication: {
        type: Number,
        min: 0,
        max: 10,
        default: null,
      },
    },

    summary: {
      type: String,
      required: true,
    },

    strengths: {
      type: [String],
      default: [],
    },

    weaknesses: {
      type: [String],
      default: [],
    },

    topicsToRevise: {
      type: [String],
      default: [],
    },

    bestAnswer: {
      type: answerHighlightSchema,
      default: undefined,
    },

    weakestAnswer: {
      type: answerHighlightSchema,
      default: undefined,
    },

    improvementRoadmap: {
      type: [roadmapItemSchema],
      default: [],
    },

    totalQuestions: {
      type: Number,
      required: true,
      min: 1,
    },

    answeredQuestions: {
      type: Number,
      default: 0,
      min: 0,
    },

    evaluatedQuestions: {
      type: Number,
      required: true,
      min: 0,
    },

    unansweredQuestions: {
      type: Number,
      default: 0,
      min: 0,
    },

    unevaluatedQuestions: {
      type: Number,
      default: 0,
      min: 0,
    },

    completionPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
  },
  {
    timestamps: true,
  }
);

const InterviewReport = mongoose.model(
  "InterviewReport",
  interviewReportSchema
);

export default InterviewReport;
