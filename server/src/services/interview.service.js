
import Interview from "../models/interview.model.js";
import Resume from "../models/resume.model.js";
import { generateQuizWithAI } from "./quiz.ai.service.js";
import JobDescription from "../models/jobDescription.model.js";
import {
  generateInterviewQuestionsWithAI,
} from "./interview.ai.service.js";
import {
  evaluateInterviewAnswerWithAI,
} from "./interview.evaluation.ai.service.js";
import {
  generateAdaptiveDecisionWithAI,
} from "./interview.adaptive.ai.service.js";
import InterviewReport from "../models/interviewReport.model.js";
import {
  generateInterviewReportWithAI,
} from "./interview.report.ai.service.js";
import MatchReport from "../models/matchReport.model.js";

// Calculate average score.
const calculateAverageScore = (scores) => {
  if (!scores.length) return 0;

  const average =
    scores.reduce((total, score) => total + score, 0) /
    scores.length;

  return Math.round(average * 10) / 10;
};

// ======================================================
// CREATE INTERVIEW
// ======================================================

export const createInterview = async (userId, interviewData) => {
  const {
    interviewType,
    difficulty,
    duration,
  } = interviewData;

  const interview = await Interview.create({
    user: userId,
    interviewType,
    difficulty: difficulty || "medium",
    duration: duration || 30,
  });

  return interview;
};

// ======================================================
// GET USER INTERVIEWS
// ======================================================

export const getUserInterviews = async (userId) => {
  const interviews = await Interview.find({
    user: userId,
  }).sort({ createdAt: -1 });

  return interviews;
};

// ======================================================
// GET INTERVIEW BY ID
// ======================================================

export const getInterviewById = async (interviewId, userId) => {
  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId,
  });

  return interview;
};

// ======================================================
// START INTERVIEW
// ======================================================

export const startInterview = async (interviewId, userId) => {
  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId,
  });

  if (!interview) return null;

  if (interview.status !== "pending") {
    throw new Error("Only pending interviews can be started.");
  }

  interview.status = "in-progress";
  interview.startedAt = new Date();

  await interview.save();

  return interview;
};

// ======================================================
// COMPLETE INTERVIEW
// ======================================================


export const completeInterview = async (interviewId, userId) => {
  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId,
  });

  if (!interview) return null;

  if (interview.interviewType === "quiz") {
    throw new Error(
      "Quiz sessions must be completed through quiz evaluation."
    );
  }

  if (interview.status !== "in-progress") {
    throw new Error(
      "Only in-progress interviews can be completed."
    );
  }

  interview.status = "completed";
  interview.completedAt = new Date();

  await interview.save();

  return interview;
};


// ======================================================
// ADD QUESTIONS TO INTERVIEW
// ======================================================

export const addQuestionsToInterview = async (
  interviewId,
  userId,
  questions
) => {
  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId,
  });

  if (!interview) return null;

  if (interview.status !== "pending") {
    throw new Error(
      "Questions can only be added to pending interviews."
    );
  }

  interview.questions.push(...questions);

  await interview.save();

  return interview;
};

// ======================================================
// SUBMIT ANSWER
// ======================================================

export const submitAnswer = async (
  interviewId,
  userId,
  questionId,
  userAnswer
) => {
  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId,
  });

  if (!interview) return null;

  if (interview.status !== "in-progress") {
    throw new Error(
      "Answers can only be submitted to an in-progress interview."
    );
  }

  const question = interview.questions.id(questionId);

  if (!question) return null;

  if (question.questionType === "mcq") {
    if (!question.options.includes(userAnswer)) {
      throw new Error("Please select a valid option.");
    }
  }

  if (question.userAnswer !== userAnswer) {
    question.userAnswer = userAnswer;

    question.evaluationStatus = "not-evaluated";
    question.answerEvaluation = null;
  }

  await interview.save();

  return {
    interviewId: interview._id,
    question: {
      _id: question._id,
      questionText: question.questionText,
      questionType: question.questionType,
      userAnswer: question.userAnswer,
    },
  };
};

// ======================================================
// EVALUATE QUIZ
// ======================================================


export const evaluateQuiz = async (interviewId, userId) => {
  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId,
  });

  if (!interview) return null;

  if (interview.interviewType !== "quiz") {
    throw new Error("Only quiz sessions can be evaluated.");
  }

  if (
    interview.status !== "in-progress" &&
    interview.status !== "completed"
  ) {
    throw new Error(
      "Only in-progress or previously completed quizzes can be evaluated."
    );
  }

  if (interview.questions.length === 0) {
    throw new Error("This quiz has no questions.");
  }

  // Return the existing result if evaluation was already saved.
  if (interview.quizResult?.evaluatedAt) {
    return {
      interviewId: interview._id,
      score: interview.quizResult.score,
      totalQuestions: interview.quizResult.totalQuestions,
      percentage: interview.quizResult.percentage,
      results: interview.questions.map((question) => ({
        questionId: question._id,
        questionText: question.questionText,
        userAnswer: question.userAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect: question.isCorrect,
      })),
    };
  }

  // Do not generate a result for unanswered questions.
  const unansweredQuestions = interview.questions.filter(
    (question) => !question.userAnswer?.trim()
  );

  if (unansweredQuestions.length > 0) {
    throw new Error(
      "Please answer all questions before submitting."
    );
  }

  let score = 0;

  for (const question of interview.questions) {
    if (!question.correctAnswer) {
      throw new Error(
        "A question is missing its correct answer."
      );
    }

    question.isCorrect =
      question.userAnswer === question.correctAnswer;

    if (question.isCorrect) {
      score++;
    }
  }

  const totalQuestions = interview.questions.length;

  const percentage = Math.round(
    (score / totalQuestions) * 100
  );

  interview.quizResult = {
    score,
    totalQuestions,
    percentage,
    evaluatedAt: new Date(),
  };

  interview.status = "completed";

  if (!interview.completedAt) {
    interview.completedAt = new Date();
  }

  await interview.save();

  return {
    interviewId: interview._id,
    score,
    totalQuestions,
    percentage,
    results: interview.questions.map((question) => ({
      questionId: question._id,
      questionText: question.questionText,
      userAnswer: question.userAnswer,
      correctAnswer: question.correctAnswer,
      isCorrect: question.isCorrect,
    })),
  };
};


// ======================================================
// GET INTERVIEW HISTORY
// ======================================================

export const getInterviewHistory = async (userId) => {
  const interviews = await Interview.find({
    user: userId,
    status: "completed",
  })
    .select(
      "interviewType difficulty duration status startedAt completedAt createdAt questions"
    )
    .sort({ completedAt: -1 });

  return interviews.map((interview) => ({
    _id: interview._id,
    interviewType: interview.interviewType,
    difficulty: interview.difficulty,
    duration: interview.duration,
    status: interview.status,
    startedAt: interview.startedAt,
    completedAt: interview.completedAt,
    createdAt: interview.createdAt,
    totalQuestions: interview.questions.length,
    answeredQuestions: interview.questions.filter(
      (question) => question.userAnswer
    ).length,
  }));
};

// ======================================================
// GET QUIZ RESULT
// ======================================================

export const getQuizResult = async (interviewId, userId) => {
  console.log("\n========== QUIZ RESULT DEBUG ==========");

  console.log("Interview ID:", interviewId);
  console.log("User ID:", userId);

  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId,
  });

  console.log("Interview found:", Boolean(interview));

  if (!interview) {
    console.log("FAILED: Interview not found for this user.");
    console.log("=======================================\n");
    return null;
  }

  console.log("Interview type:", interview.interviewType);
  console.log("Interview status:", interview.status);
  console.log("Quiz result:", interview.quizResult);

  if (interview.interviewType !== "quiz") {
    console.log("FAILED: This is not a quiz.");
  }

  if (interview.status !== "completed") {
    console.log("FAILED: Quiz is not completed.");
  }

  if (!interview.quizResult?.evaluatedAt) {
    console.log("FAILED: Quiz result has no evaluatedAt date.");
  }

  console.log("=======================================\n");

  if (
    interview.interviewType !== "quiz" ||
    interview.status !== "completed" ||
    !interview.quizResult?.evaluatedAt
  ) {
    return null;
  }

  return {
    interviewId: interview._id,
    interviewType: interview.interviewType,
    difficulty: interview.difficulty,
    score: interview.quizResult.score,
    totalQuestions: interview.quizResult.totalQuestions,
    percentage: interview.quizResult.percentage,
    evaluatedAt: interview.quizResult.evaluatedAt,
    completedAt: interview.completedAt,
    results: interview.questions.map((question) => ({
      questionId: question._id,
      questionText: question.questionText,
      userAnswer: question.userAnswer,
      correctAnswer: question.correctAnswer,
      isCorrect: question.isCorrect,
      explanation: question.explanation,
    })),
  };
};

// ======================================================
// GENERATE QUIZ
// ======================================================

export const generateQuizForInterview = async (
  interviewId,
  userId,
  questionCount = 5
) => {
  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId,
  });

  if (!interview) return null;

  if (interview.interviewType !== "quiz") {
    throw new Error(
      "Quiz generation is only allowed for quiz sessions."
    );
  }

  if (interview.status !== "pending") {
    throw new Error(
      "Quiz can only be generated for pending sessions."
    );
  }

  if (interview.questions.length > 0) {
    throw new Error(
      "Questions have already been generated for this quiz."
    );
  }

  const resume = await Resume.findOne({
    user: userId,
    analysisStatus: "completed",
  }).sort({ createdAt: -1 });

  if (!resume || !resume.parsedData) {
    throw new Error(
      "Please upload and analyze your resume before generating a quiz."
    );
  }

  const generatedQuestions = await generateQuizWithAI(
    resume.parsedData,
    interview.difficulty,
    questionCount
  );

  interview.questions.push(
    ...generatedQuestions.map((question) => ({
      questionText: question.questionText,
      questionType: "mcq",
      options: question.options,
      correctAnswer: question.correctAnswer,
      topic: question.topic,
      difficulty: question.difficulty,
      explanation: question.explanation,
    }))
  );

  await interview.save();

  return {
    interviewId: interview._id,
    interviewType: interview.interviewType,
    difficulty: interview.difficulty,
    totalQuestions: interview.questions.length,
    questions: interview.questions.map((question) => ({
      _id: question._id,
      questionText: question.questionText,
      questionType: question.questionType,
      options: question.options,
      topic: question.topic,
      difficulty: question.difficulty,
    })),
  };
};

// ======================================================
// GENERATE PERSONALIZED INTERVIEW
// ======================================================

export const generatePersonalizedInterview = async (
  interviewId,
  userId,
  questionCount = 5,
  matchReportId = null
) => {
  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId,
  });

  if (!interview) return null;

  if (interview.interviewType !== "interview") {
    throw new Error(
      "Personalized question generation is only allowed for interview sessions."
    );
  }

  if (interview.status !== "pending") {
    throw new Error(
      "Questions can only be generated for pending interviews."
    );
  }

  if (interview.questions.length > 0) {
    throw new Error(
      "Questions have already been generated for this interview."
    );
  }

  const resume = await Resume.findOne({
    user: userId,
    analysisStatus: "completed",
  }).sort({ createdAt: -1 });

  if (!resume || !resume.parsedData) {
    throw new Error(
      "Please upload and analyze your resume before generating interview questions."
    );
  }

  const jobDescription = await JobDescription.findOne({
    user: userId,
    analysisStatus: "completed",
  }).sort({ createdAt: -1 });

  let matchContext = null;

  if (matchReportId) {
    const matchReport = await MatchReport.findOne({
      _id: matchReportId,
      user: userId,
    });

    if (!matchReport) {
      throw new Error(
        "Match report not found or access denied."
      );
    }

    if (
      String(matchReport.resume) !== String(resume._id)
    ) {
      throw new Error(
        "The selected match report does not belong to the current resume."
      );
    }

    matchContext = {
      requiredSkills: matchReport.skillAnalysis
        .filter((item) => item.category === "required")
        .map((item) => ({
          skill: item.skill,
          status: item.status,
          evidence: item.evidence,
        })),

      preferredSkills: matchReport.skillAnalysis
        .filter((item) => item.category === "preferred")
        .map((item) => ({
          skill: item.skill,
          status: item.status,
          evidence: item.evidence,
        })),

      improvementAreas: matchReport.improvementAreas,
    };
  }

  const candidateProfile = {
    resume: resume.parsedData,

    jobDescription: jobDescription
      ? {
          jobTitle: jobDescription.jobTitle,
          companyName: jobDescription.companyName,
          description: jobDescription.description,
          extractedData: jobDescription.extractedData,
        }
      : null,
  };

  const generatedQuestions =
    await generateInterviewQuestionsWithAI(
      candidateProfile,
      interview.difficulty,
      questionCount,
      matchContext
    );

  interview.questions.push(
    ...generatedQuestions.map((question) => ({
      questionText: question.questionText,
      questionType: question.questionType,
      options: [],
      correctAnswer: null,
      topic: question.topic,
      difficulty: question.difficulty,
      evaluationCriteria: question.evaluationCriteria,
    }))
  );

  await interview.save();

  return {
    interviewId: interview._id,
    interviewType: interview.interviewType,
    difficulty: interview.difficulty,
    totalQuestions: interview.questions.length,

    questions: interview.questions.map((question) => ({
      _id: question._id,
      questionText: question.questionText,
      questionType: question.questionType,
      topic: question.topic,
      difficulty: question.difficulty,
    })),
  };
};

// ======================================================
// EVALUATE INTERVIEW ANSWER
// ======================================================


export const evaluateInterviewAnswer = async (
  interviewId,
  userId,
  questionId
) => {
  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId,
  });

  if (!interview) return null;

  if (interview.interviewType !== "interview") {
    throw new Error(
      "AI answer evaluation is only available for interview sessions."
    );
  }

  if (interview.status !== "in-progress") {
    throw new Error(
      "Answers can only be evaluated in an in-progress interview."
    );
  }

  const question = interview.questions.id(questionId);

  if (!question) {
    throw new Error("Interview question not found.");
  }

  if (question.questionType === "mcq") {
    throw new Error(
      "MCQ answers must be evaluated using quiz evaluation."
    );
  }

  if (!question.userAnswer || !question.userAnswer.trim()) {
    throw new Error(
      "Please submit your answer before requesting evaluation."
    );
  }

  if (
    !question.evaluationCriteria ||
    question.evaluationCriteria.length === 0
  ) {
    throw new Error(
      "Evaluation criteria are missing for this question."
    );
  }

  // Reuse an existing evaluation instead of evaluating twice.
  // This makes the endpoint idempotent.
  let evaluation = question.answerEvaluation;

  if (
    question.evaluationStatus !== "evaluated" ||
    !evaluation
  ) {
    evaluation = await evaluateInterviewAnswerWithAI({
      questionText: question.questionText,
      candidateAnswer: question.userAnswer,
      evaluationCriteria: question.evaluationCriteria,
      difficulty: question.difficulty,
    });

    question.answerEvaluation = evaluation;
    question.evaluationStatus = "evaluated";

    await interview.save();
  }

  // Always return the same response structure.
  return {
    interviewId: interview._id,
    questionId: question._id,
    questionText: question.questionText,
    userAnswer: question.userAnswer,
    evaluationStatus: question.evaluationStatus,
    evaluation: {
      technicalAccuracy: evaluation.technicalAccuracy,
      completeness: evaluation.completeness,
      clarity: evaluation.clarity,
      depth: evaluation.depth,
      overallScore: evaluation.overallScore,
      feedback: evaluation.feedback,
      strengths: evaluation.strengths,
      improvements: evaluation.improvements,
      evaluatedAt: evaluation.evaluatedAt,
    },
  };
};


// ======================================================
// ADAPTIVE INTERVIEW DECISION
// ======================================================

export const getAdaptiveInterviewDecision = async (
  interviewId,
  userId,
  questionId
) => {
  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId,
  });

  if (!interview) return null;

  if (interview.interviewType !== "interview") {
    throw new Error(
      "Adaptive decisions are only available for interview sessions."
    );
  }

  if (interview.status !== "in-progress") {
    throw new Error(
      "Adaptive decisions require an in-progress interview."
    );
  }

  const question = interview.questions.id(questionId);

  if (!question) {
    throw new Error("Interview question not found.");
  }

  if (question.questionType === "mcq") {
    throw new Error(
      "Adaptive decisions are not available for MCQ questions."
    );
  }

  if (
    question.evaluationStatus !== "evaluated" ||
    !question.answerEvaluation
  ) {
    throw new Error(
      "Evaluate the candidate's answer before requesting an adaptive decision."
    );
  }

  if (question.adaptiveDecision) {
    throw new Error(
      "An adaptive decision has already been generated for this question."
    );
  }

  const previousFollowUps = interview.questions.filter(
    (item) =>
      item.isFollowUp &&
      String(item.parentQuestionId) === String(question._id)
  ).length;

  const MAX_FOLLOW_UPS = 2;

  const decision = await generateAdaptiveDecisionWithAI({
    questionText: question.questionText,
    candidateAnswer: question.userAnswer,
    evaluation: question.answerEvaluation,
    evaluationCriteria: question.evaluationCriteria,
    difficulty: question.difficulty,
    previousFollowUps,
  });

  const finalAction =
    previousFollowUps >= MAX_FOLLOW_UPS
      ? "next-topic"
      : decision.action;

  question.adaptiveDecision = {
    action: finalAction,
    reasoning:
      previousFollowUps >= MAX_FOLLOW_UPS
        ? "Maximum follow-up limit reached. Moving to the next topic."
        : decision.reasoning,
    decidedAt: new Date(),
  };

  let followUpQuestion = null;

  if (finalAction !== "next-topic") {
    if (!decision.followUpQuestion?.trim()) {
      throw new Error(
        "AI selected a follow-up action but did not generate a follow-up question."
      );
    }

    followUpQuestion = {
      questionText: decision.followUpQuestion,
      questionType: decision.questionType,
      options: [],
      correctAnswer: null,
      topic: decision.topic,
      difficulty: decision.difficulty,
      evaluationCriteria: decision.evaluationCriteria,
      isFollowUp: true,
      parentQuestionId: question._id,
    };

    interview.questions.push(followUpQuestion);
  }

  await interview.save();

  return {
    interviewId: interview._id,
    originalQuestionId: question._id,
    decision: {
      action: finalAction,
      reasoning: question.adaptiveDecision.reasoning,
    },
    followUpQuestion: followUpQuestion
      ? {
          questionId:
            interview.questions[interview.questions.length - 1]._id,
          questionText: followUpQuestion.questionText,
          questionType: followUpQuestion.questionType,
          topic: followUpQuestion.topic,
          difficulty: followUpQuestion.difficulty,
          evaluationCriteria: followUpQuestion.evaluationCriteria,
        }
      : null,
  };
};

// ======================================================
// GENERATE FINAL INTERVIEW REPORT
// ======================================================


export const generateFinalInterviewReport = async (
  interviewId,
  userId
) => {
  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId,
  });

  if (!interview) return null;

  if (interview.interviewType !== "interview") {
    throw new Error(
      "Final reports are only available for AI interview sessions."
    );
  }

  if (interview.status !== "completed") {
    throw new Error(
      "Complete the interview before generating the final report."
    );
  }

  if (!interview.questions.length) {
    throw new Error("This interview has no questions.");
  }

  // Return an existing report instead of generating duplicates.
  const existingReport = await InterviewReport.findOne({
    interview: interview._id,
    user: userId,
  });

  if (existingReport) {
    return existingReport;
  }

  // Try to evaluate every submitted answer that has not yet
  // received a valid evaluation.
  for (const question of interview.questions) {
    const hasAnswer = Boolean(question.userAnswer?.trim());

    if (!hasAnswer) continue;

    const hasValidEvaluation =
      question.evaluationStatus === "evaluated" &&
      Boolean(question.answerEvaluation);

    if (hasValidEvaluation) continue;

    // Do not attempt evaluation without evaluation criteria.
    if (
      !question.evaluationCriteria ||
      question.evaluationCriteria.length === 0
    ) {
      continue;
    }

    try {
      const evaluation = await evaluateInterviewAnswerWithAI({
        questionText: question.questionText,
        candidateAnswer: question.userAnswer,
        evaluationCriteria: question.evaluationCriteria,
        difficulty: question.difficulty,
      });

      question.answerEvaluation = evaluation;
      question.evaluationStatus = "evaluated";
    } catch (error) {
      // One failed evaluation must not prevent the report
      // from being generated using other successful answers.
      console.error(
        `Could not evaluate question ${question._id}:`,
        error.message
      );
    }
  }

  // Persist any evaluations completed during report generation.
  await interview.save();

  const answeredQuestions = interview.questions.filter(
    (question) => Boolean(question.userAnswer?.trim())
  );

  const evaluatedQuestions = interview.questions.filter(
    (question) =>
      Boolean(question.userAnswer?.trim()) &&
      question.evaluationStatus === "evaluated" &&
      Boolean(question.answerEvaluation)
  );

  const totalQuestions = interview.questions.length;
  const answeredCount = answeredQuestions.length;
  const evaluatedCount = evaluatedQuestions.length;

  const unansweredCount = totalQuestions - answeredCount;
  const unevaluatedCount = answeredCount - evaluatedCount;

  const completionPercentage = Math.round(
    (evaluatedCount / totalQuestions) * 100
  );

  // Prepare only evaluated answers for AI report generation.
  const answerEvaluations = evaluatedQuestions.map(
    (question) => ({
      question: question.questionText,
      answer: question.userAnswer,
      topic: question.topic,
      questionType: question.questionType,
      difficulty: question.difficulty,
      evaluationCriteria: question.evaluationCriteria,

      evaluation: {
        technicalAccuracy:
          question.answerEvaluation.technicalAccuracy,

        completeness:
          question.answerEvaluation.completeness,

        clarity:
          question.answerEvaluation.clarity,

        depth:
          question.answerEvaluation.depth,

        overallScore:
          question.answerEvaluation.overallScore,

        feedback:
          question.answerEvaluation.feedback,

        strengths:
          question.answerEvaluation.strengths,

        improvements:
          question.answerEvaluation.improvements,
      },
    })
  );

  // Never invent scores. If no answers were evaluated,
  // all three scores remain null.
  let scores = {
    overall: null,
    technical: null,
    communication: null,
  };

  let aiReport = {
    summary:
      "There was not enough evaluated interview evidence to generate a performance assessment. Submit and evaluate answers in future interviews to receive meaningful scores and personalized feedback.",

    strengths: [],
    weaknesses: [],
    topicsToRevise: [],
    bestAnswer: undefined,
    weakestAnswer: undefined,
    improvementRoadmap: [],
  };

  if (evaluatedCount > 0) {
    const overallScore = calculateAverageScore(
      evaluatedQuestions.map(
        (question) =>
          question.answerEvaluation.overallScore
      )
    );

    const technicalScore = calculateAverageScore(
      evaluatedQuestions.map(
        (question) =>
          question.answerEvaluation.technicalAccuracy.score
      )
    );

    const communicationScore = calculateAverageScore(
      evaluatedQuestions.map(
        (question) =>
          question.answerEvaluation.clarity.score
      )
    );

    scores = {
      overall: overallScore,
      technical: technicalScore,
      communication: communicationScore,
    };

    aiReport = await generateInterviewReportWithAI({
      interviewType: interview.interviewType,
      difficulty: interview.difficulty,
      answerEvaluations,
    });
  }

  // Save the report, including partial-completion statistics.
  const report = await InterviewReport.create({
    user: userId,
    interview: interview._id,

    scores,

    summary: aiReport.summary,
    strengths: aiReport.strengths,
    weaknesses: aiReport.weaknesses,
    topicsToRevise: aiReport.topicsToRevise,

    bestAnswer: aiReport.bestAnswer,
    weakestAnswer: aiReport.weakestAnswer,

    improvementRoadmap: aiReport.improvementRoadmap,

    totalQuestions,
    answeredQuestions: answeredCount,
    evaluatedQuestions: evaluatedCount,
    unansweredQuestions: unansweredCount,
    unevaluatedQuestions: unevaluatedCount,
    completionPercentage,
  });

  return report;
};
