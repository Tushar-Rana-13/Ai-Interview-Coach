
import Resume from "../models/resume.model.js";
import JobDescription from "../models/jobDescription.model.js";
import MatchReport from "../models/matchReport.model.js";

import { analyzeResumeJobMatch } from "./match.ai.service.js";

export const createResumeJobMatch = async (
  userId,
  resumeId,
  jobDescriptionId
) => {
  // 1. Retrieve documents and verify ownership.
  const [resume, jobDescription] = await Promise.all([
    Resume.findOne({
      _id: resumeId,
      user: userId,
    }),

    JobDescription.findOne({
      _id: jobDescriptionId,
      user: userId,
    }),
  ]);

  if (!resume) {
    throw new Error("Resume not found.");
  }

  if (!jobDescription) {
    throw new Error("Job description not found.");
  }

  // 2. Validate extracted data.
  const resumeData = resume.parsedData;
  const jobData = jobDescription.extractedData;

  if (!resumeData || !Array.isArray(resumeData.skills)) {
    throw new Error("Resume has not been analyzed successfully.");
  }

  if (
    !jobData ||
    !Array.isArray(jobData.requiredSkills)
  ) {
    throw new Error("Job description has not been analyzed successfully.");
  }

  // 3. Send data to AI for evidence-based analysis.
  const aiAnalysis = await analyzeResumeJobMatch(
    resumeData,
    {
      ...jobData.toObject?.() || jobData,
      jobTitle: jobDescription.jobTitle,
      companyName: jobDescription.companyName,
    }
  );

 
  // 4. Validate that AI evaluated every required and preferred skill.
  const requiredSkills = jobData.requiredSkills || [];
  const preferredSkills = jobData.preferredSkills || [];

  const expectedSkills = [
    ...requiredSkills.map((skill) => ({
      skill,
      category: "required",
    })),
    ...preferredSkills.map((skill) => ({
      skill,
      category: "preferred",
    })),
  ];

  const skillAnalysisMap = new Map(
    aiAnalysis.skillAnalysis.map((item) => [
      `${item.category}:${item.skill.trim().toLowerCase()}`,
      item,
    ])
  );

  const normalizedSkillAnalysis = expectedSkills.map(
    ({ skill, category }) => {
      const key = `${category}:${skill.trim().toLowerCase()}`;
      const result = skillAnalysisMap.get(key);

      if (!result) {
        throw new Error(
          `AI failed to evaluate the ${category} skill: ${skill}`
        );
      }

      return {
        ...result,
        skill,
        category,
      };
    }
  );

  // 5. Calculate score using required skills only.
  const requiredAnalysis = normalizedSkillAnalysis.filter(
    (item) => item.category === "required"
  );

  const scorePoints = requiredAnalysis.reduce((total, item) => {
    if (item.status === "matched") return total + 1;
    if (item.status === "partial") return total + 0.5;
    return total;
  }, 0);

  const totalSkills = requiredAnalysis.length;

  const matchScore =
    totalSkills > 0
      ? Math.round((scorePoints / totalSkills) * 100)
      : null;

  // 6. Separate required skill results.
  const matchingSkills = requiredAnalysis
    .filter((item) => item.status === "matched")
    .map((item) => item.skill);

  const missingSkills = requiredAnalysis
    .filter((item) => item.status === "missing")
    .map((item) => item.skill);

  const additionalSkills = (resumeData.skills || []).filter(
    (skill) =>
      !expectedSkills.some(
        ({ skill: expected }) =>
          expected.trim().toLowerCase() === skill.trim().toLowerCase()
      )
  );


  // 7. Save report.
  const matchReport = await MatchReport.create({
    user: userId,
    resume: resume._id,
    jobDescription: jobDescription._id,
    matchScore,
    matchingSkills,
    missingSkills,
    additionalSkills,
    skillAnalysis: normalizedSkillAnalysis,
    strengths: aiAnalysis.strengths,
    improvementAreas: aiAnalysis.improvementAreas,
    recommendations: aiAnalysis.recommendations,
    summary: aiAnalysis.summary,
  });

  return matchReport;
};

export const getUserMatchReports = async (userId) => {
  return MatchReport.find({ user: userId })
    .populate("resume", "originalFileName")
    .populate("jobDescription", "jobTitle companyName")
    .sort({ createdAt: -1 });
};

export const getMatchReportById = async (userId, reportId) => {
  const report = await MatchReport.findOne({
    _id: reportId,
    user: userId,
  })
    .populate("resume", "originalFileName")
    .populate("jobDescription", "jobTitle companyName");

  if (!report) {
    throw new Error("Match report not found.");
  }

  return report;
};
