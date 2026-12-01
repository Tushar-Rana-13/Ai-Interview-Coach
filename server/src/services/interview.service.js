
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

const calculateAverageScore = (scores) => {
  if (!scores.length) return 0;

  const average =
    scores.reduce((total, score) => total + score, 0) /
    scores.length;

  return Math.round(average * 10) / 10;
};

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


export const getUserInterviews = async (userId) => {
  const interviews = await Interview.find({
    user: userId,
  }).sort({ createdAt: -1 });

  return interviews;
};


export const getInterviewById = async (interviewId, userId) => {
  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId,
  });

  return interview;
};


export const startInterview = async (interviewId, userId) => {
  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId,
  });

  if (!interview) {
    return null;
  }

  if (interview.status !== "pending") {
    throw new Error("Only pending interviews can be started.");
  }

  interview.status = "in-progress";
  interview.startedAt = new Date();

  await interview.save();

  return interview;
};


export const completeInterview = async (interviewId, userId) => {
  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId,
  });

  if (!interview) {
    return null;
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


export const addQuestionsToInterview = async (
  interviewId,
  userId,
  questions
) => {
  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId,
  });

  if (!interview) {
    return null;
  }

  if (interview.status !== "pending") {
    throw new Error(
      "Questions can only be added to pending interviews."
    );
  }

  interview.questions.push(...questions);

  await interview.save();

  return interview;
};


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

  if (!interview) {
    return null;
  }

  if (interview.status !== "in-progress") {
    throw new Error(
      "Answers can only be submitted to an in-progress interview."
    );
  }

  const question = interview.questions.id(questionId);

  if (!question) {
    return null;
  }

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


export const evaluateQuiz = async (interviewId, userId) => {
  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId,
  });

  if (!interview) {
    return null;
  }

  if (interview.interviewType !== "quiz") {
    throw new Error("Only quiz sessions can be evaluated.");
  }

  if (interview.status !== "in-progress") {
    throw new Error("Only in-progress quizzes can be evaluated.");
  }

  if (interview.questions.length === 0) {
    throw new Error("This quiz has no questions.");
  }

  const unansweredQuestions = interview.questions.filter(
    (question) => !question.userAnswer
  );

  if (unansweredQuestions.length > 0) {
    throw new Error("Please answer all questions before submitting.");
  }

  let score = 0;

  for (const question of interview.questions) {
    if (!question.correctAnswer) {
      throw new Error("A question is missing its correct answer.");
    }

    question.isCorrect =
      question.userAnswer === question.correctAnswer;

    if (question.isCorrect) {
      score++;
    }
  }

  
const totalQuestions = interview.questions.length;
const percentage = Math.round((score / totalQuestions) * 100);

interview.quizResult = {
  score,
  totalQuestions,
  percentage,
  evaluatedAt: new Date(),
};

interview.status = "completed";
interview.completedAt = new Date();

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


export const getQuizResult = async (interviewId, userId) => {
  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId,
    interviewType: "quiz",
    status: "completed",
  }).select(
    "interviewType difficulty quizResult questions createdAt completedAt"
  );

  if (!interview) {
    return null;
  }

  if (!interview.quizResult?.evaluatedAt) {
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


export const generateQuizForInterview = async (
  interviewId,
  userId,
  questionCount = 5
) => {
  // 1. Find the user's interview session
  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId,
  });

  if (!interview) {
    return null;
  }

  // 2. Validate session type and status
  if (interview.interviewType !== "quiz") {
    throw new Error("Quiz generation is only allowed for quiz sessions.");
  }

  if (interview.status !== "pending") {
    throw new Error("Quiz can only be generated for pending sessions.");
  }

  if (interview.questions.length > 0) {
    throw new Error("Questions have already been generated for this quiz.");
  }

  // 3. Find the user's latest successfully analyzed resume
  const resume = await Resume.findOne({
    user: userId,
    analysisStatus: "completed",
  }).sort({ createdAt: -1 });

  if (!resume || !resume.parsedData) {
    throw new Error(
      "Please upload and analyze your resume before generating a quiz."
    );
  }

  // 4. Generate personalized questions using Gemini
  const generatedQuestions = await generateQuizWithAI(
    resume.parsedData,
    interview.difficulty,
    questionCount
  );

  // 5. Save generated questions in the interview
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

  // 6. Return questions without answers or explanations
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


export const generatePersonalizedInterview = async (
  interviewId,
  userId,
  questionCount = 5
) => {
  // 1. Find the user's interview session
  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId,
  });

  if (!interview) {
    return null;
  }

  // 2. Validate interview type and status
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

  // 3. Fetch the latest successfully analyzed resume
  const resume = await Resume.findOne({
    user: userId,
    analysisStatus: "completed",
  }).sort({ createdAt: -1 });

  if (!resume || !resume.parsedData) {
    throw new Error(
      "Please upload and analyze your resume before generating interview questions."
    );
  }

  // 4. Fetch the latest analyzed job description (optional)
  const jobDescription = await JobDescription.findOne({
    user: userId,
    analysisStatus: "completed",
  }).sort({ createdAt: -1 });

  // 5. Build the candidate profile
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

  // 6. Generate personalized questions using AI
  const generatedQuestions =
    await generateInterviewQuestionsWithAI(
      candidateProfile,
      interview.difficulty,
      questionCount
    );

  // 7. Save generated questions in MongoDB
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

  // 8. Return safe question data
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


export const evaluateInterviewAnswer = async (
  interviewId,
  userId,
  questionId
) => {
  // 1. Find interview belonging to authenticated user
  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId,
  });

  if (!interview) {
    return null;
  }

  // 2. Validate interview type
  if (interview.interviewType !== "interview") {
    throw new Error(
      "AI answer evaluation is only available for interview sessions."
    );
  }

  // 3. Validate interview status
  if (interview.status !== "in-progress") {
    throw new Error(
      "Answers can only be evaluated in an in-progress interview."
    );
  }

  // 4. Find the requested question
  const question = interview.questions.id(questionId);

  if (!question) {
    throw new Error("Interview question not found.");
  }

  if (question.questionType === "mcq") {
  throw new Error(
    "MCQ answers must be evaluated using quiz evaluation."
  );
}

  // 5. Check whether answer has been submitted
  if (!question.userAnswer || !question.userAnswer.trim()) {
    throw new Error(
      "Please submit your answer before requesting evaluation."
    );
  }

  // 6. Prevent duplicate evaluation
  if (question.evaluationStatus === "evaluated") {
    throw new Error(
      "This answer has already been evaluated."
    );
  }

  // 7. Ensure evaluation criteria exist
  if (
    !question.evaluationCriteria ||
    question.evaluationCriteria.length === 0
  ) {
    throw new Error(
      "Evaluation criteria are missing for this question."
    );
  }

  // 8. Evaluate answer using AI
  const evaluation = await evaluateInterviewAnswerWithAI({
    questionText: question.questionText,
    candidateAnswer: question.userAnswer,
    evaluationCriteria: question.evaluationCriteria,
    difficulty: question.difficulty,
  });

  // 9. Save evaluation in MongoDB
  question.answerEvaluation = evaluation;
  question.evaluationStatus = "evaluated";

  await interview.save();

  // 10. Return evaluation feedback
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

  if (question.evaluationStatus !== "evaluated" ||
      !question.answerEvaluation) {
    throw new Error(
      "Evaluate the candidate's answer before requesting an adaptive decision."
    );
  }

  if (question.adaptiveDecision) {
    throw new Error(
      "An adaptive decision has already been generated for this question."
    );
  }

  // Find all follow-up questions linked to this original question.
  const previousFollowUps = interview.questions.filter(
    (item) =>
      item.isFollowUp &&
      String(item.parentQuestionId) === String(question._id)
  ).length;

  const decision = await generateAdaptiveDecisionWithAI({
    questionText: question.questionText,
    candidateAnswer: question.userAnswer,
    evaluation: question.answerEvaluation,
    evaluationCriteria: question.evaluationCriteria,
    difficulty: question.difficulty,
    previousFollowUps,
  });

  // Store the AI decision against the original question.
  question.adaptiveDecision = {
    action: decision.action,
    reasoning: decision.reasoning,
    decidedAt: new Date(),
  };

  let followUpQuestion = null;

  // Create a new interview question if AI recommends one.
  if (decision.action !== "next-topic") {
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
      action: decision.action,
      reasoning: decision.reasoning,
    },
    followUpQuestion: followUpQuestion
      ? {
          questionId: interview.questions[
            interview.questions.length - 1
          ]._id,
          questionText: followUpQuestion.questionText,
          questionType: followUpQuestion.questionType,
          topic: followUpQuestion.topic,
          difficulty: followUpQuestion.difficulty,
          evaluationCriteria: followUpQuestion.evaluationCriteria,
        }
      : null,
  };
};


export const generateFinalInterviewReport = async (
  interviewId,
  userId
) => {
  // 1. Find the interview belonging to this user.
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

  // 2. Prevent duplicate reports.
  const existingReport = await InterviewReport.findOne({
    interview: interview._id,
    user: userId,
  });

  if (existingReport) {
    return existingReport;
  }

  // 3. Make sure every question has been answered and evaluated.
  const evaluatedQuestions = interview.questions.filter(
    (question) =>
      question.userAnswer?.trim() &&
      question.evaluationStatus === "evaluated" &&
      question.answerEvaluation
  );

  if (evaluatedQuestions.length !== interview.questions.length) {
    throw new Error(
      "All interview questions must be answered and evaluated before generating the final report."
    );
  }

  // 4. Prepare answer data for AI.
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

  // 5. Calculate scores using actual evaluation data.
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

  // 6. Generate qualitative report using AI.
  const aiReport = await generateInterviewReportWithAI({
    interviewType: interview.interviewType,
    difficulty: interview.difficulty,
    answerEvaluations,
  });

  // 7. Save the final report.
  const report = await InterviewReport.create({
    user: userId,
    interview: interview._id,

    scores: {
      overall: overallScore,
      technical: technicalScore,
      communication: communicationScore,
    },

    summary: aiReport.summary,
    strengths: aiReport.strengths,
    weaknesses: aiReport.weaknesses,
    topicsToRevise: aiReport.topicsToRevise,

    bestAnswer: aiReport.bestAnswer,
    weakestAnswer: aiReport.weakestAnswer,

    improvementRoadmap: aiReport.improvementRoadmap,

    totalQuestions: interview.questions.length,
    evaluatedQuestions: evaluatedQuestions.length,
  });

  return report;
};
