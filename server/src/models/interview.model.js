
import mongoose from "mongoose";


const evaluationDimensionSchema = new mongoose.Schema(
  {
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 10,
    },

    evidence: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false }
);

const answerEvaluationSchema = new mongoose.Schema(
  {
    technicalAccuracy: {
      type: evaluationDimensionSchema,
      required: true,
    },

    completeness: {
      type: evaluationDimensionSchema,
      required: true,
    },

    clarity: {
      type: evaluationDimensionSchema,
      required: true,
    },

    depth: {
      type: evaluationDimensionSchema,
      required: true,
    },

    overallScore: {
      type: Number,
      required: true,
      min: 0,
      max: 10,
    },

    feedback: {
      type: String,
      required: true,
    },

    strengths: {
      type: [String],
      default: [],
    },

    improvements: {
      type: [String],
      default: [],
    },

    evaluatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const adaptiveDecisionSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      enum: [
        "follow-up",
        "clarification",
        "deeper-exploration",
        "next-topic",
      ],
      required: true,
    },

    reasoning: {
      type: String,
      required: true,
    },

    decidedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    questionText: {
      type: String,
      required: true,
      trim: true,
    },

    questionType: {
      type: String,
      enum: ["mcq", "technical", "behavioral", "conceptual"],
      required: true,
    },

    options: {
      type: [String],
      default: [],
    },

    correctAnswer: {
      type: String,
      default: null,
    },

    topic: {
      type: String,
      trim: true,
      default: "",
    },

    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
    },

    userAnswer: {
      type: String,
      default: "",
    },

    isCorrect: {
      type: Boolean,
      default: null,
    },

    explanation: {
      type: String,
      default: "",
    },


    evaluationCriteria: {
      type: [String],
      default: [],
    },


    evaluationStatus: {
      type: String,
      enum: ["not-evaluated", "evaluated"],
      default: "not-evaluated",
    },

    answerEvaluation: {
      type: answerEvaluationSchema,
      default: null,
    },

    isFollowUp: {
      type: Boolean,
      default: false,
    },

    parentQuestionId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    adaptiveDecision: {
      type: adaptiveDecisionSchema,
      default: null,
    },

  },
  {
    timestamps: true,
  }
);

const interviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    interviewType: {
      type: String,
      enum: ["quiz", "interview"],
      required: true,
    },

    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
    },

    duration: {
      type: Number,
      default: 30,
      min: 5,
      max: 120,
    },

    status: {
      type: String,
      enum: ["pending", "in-progress", "completed"],
      default: "pending",
    },

    startedAt: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    questions: {
      type: [questionSchema],
      default: [],
    },

    quizResult: {
      score: {
        type: Number,
        min: 0,
        default: null,
      },
      totalQuestions: {
        type: Number,
        min: 0,
        default: null,
      },
      percentage: {
        type: Number,
        min: 0,
        max: 100,
        default: null,
      },
      evaluatedAt: {
        type: Date,
        default: null,
      },
    },

  },
  {
    timestamps: true,
  }
);

const Interview = mongoose.model("Interview", interviewSchema);

export default Interview;
