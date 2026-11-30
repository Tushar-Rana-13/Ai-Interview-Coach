
import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    technologies: {
      type: [String],
      default: [],
    },
    responsibilities: {
      type: [String],
      default: [],
    },
  },
  { _id: false }
);

const experienceSchema = new mongoose.Schema(
  {
    company: String,
    role: String,
    duration: String,
    description: String,
    technologies: {
      type: [String],
      default: [],
    },
  },
  { _id: false }
);

const educationSchema = new mongoose.Schema(
  {
    institution: String,
    degree: String,
    field: String,
    startYear: String,
    endYear: String,
  },
  { _id: false }
);

const certificationSchema = new mongoose.Schema(
  {
    name: String,
    issuer: String,
    year: String,
  },
  { _id: false }
);

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    originalFileName: {
      type: String,
      trim: true,
    },

    parsedData: {
      summary: {
        type: String,
        default: "",
      },
      skills: {
        type: [String],
        default: [],
      },
      projects: {
        type: [projectSchema],
        default: [],
      },
      experience: {
        type: [experienceSchema],
        default: [],
      },
      education: {
        type: [educationSchema],
        default: [],
      },
      certifications: {
        type: [certificationSchema],
        default: [],
      },
    },

    analysisStatus: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending",
    },
  },
  { timestamps: true }
);

const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;
