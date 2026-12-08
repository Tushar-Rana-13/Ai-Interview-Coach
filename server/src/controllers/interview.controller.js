
import mongoose from "mongoose";

import {
  createInterview,
  getUserInterviews,
  getInterviewById,
  startInterview,
  completeInterview,
  addQuestionsToInterview,
  submitAnswer,
  evaluateQuiz,
  getQuizResult,
  generateQuizForInterview,
  generatePersonalizedInterview,
  evaluateInterviewAnswer,
  getAdaptiveInterviewDecision,
  generateFinalInterviewReport,
} from "../services/interview.service.js";

// Reusable ID validation
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Sanitize interview response

const formatInterview = (interview) => ({
  _id: interview._id,
  interviewType: interview.interviewType,
  difficulty: interview.difficulty,
  duration: interview.duration,
  status: interview.status,
  startedAt: interview.startedAt,
  completedAt: interview.completedAt,
  createdAt: interview.createdAt,

   quizResult: interview.quizResult,
   
  questions: interview.questions.map((question) => ({
    _id: question._id,
    questionText: question.questionText,
    questionType: question.questionType,
    options: question.options,
    topic: question.topic,
    difficulty: question.difficulty,
    userAnswer: question.userAnswer,

    evaluationStatus: question.evaluationStatus,
    answerEvaluation: question.answerEvaluation,

    isFollowUp: question.isFollowUp,
    parentQuestionId: question.parentQuestionId,
  })),
});


// CREATE INTERVIEW
export const createInterviewController = async (req, res, next) => {
  try {
    const { interviewType, difficulty, duration } = req.body;

    if (!["quiz", "interview"].includes(interviewType)) {
      return res.status(400).json({
        success: false,
        message: "Interview type must be quiz or interview.",
      });
    }

    if (
      difficulty &&
      !["easy", "medium", "hard"].includes(difficulty)
    ) {
      return res.status(400).json({
        success: false,
        message: "Difficulty must be easy, medium, or hard.",
      });
    }

    if (
      duration !== undefined &&
      (!Number.isInteger(duration) || duration < 5 || duration > 120)
    ) {
      return res.status(400).json({
        success: false,
        message: "Duration must be an integer between 5 and 120 minutes.",
      });
    }

    const interview = await createInterview(req.user._id, {
      interviewType,
      difficulty,
      duration,
    });

    return res.status(201).json({
      success: true,
      message: "Interview session created successfully.",
      data: formatInterview(interview),
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL USER INTERVIEWS
export const getUserInterviewsController = async (req, res, next) => {
  try {
    const interviews = await getUserInterviews(req.user._id);

    const safeInterviews = interviews.map(formatInterview);

    return res.status(200).json({
      success: true,
      count: safeInterviews.length,
      data: safeInterviews,
    });
  } catch (error) {
    next(error);
  }
};

// GET INTERVIEW BY ID
export const getInterviewByIdController = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID.",
      });
    }

    const interview = await getInterviewById(id, req.user._id);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: formatInterview(interview),
    });
  } catch (error) {
    next(error);
  }
};

// START INTERVIEW
export const startInterviewController = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID.",
      });
    }

    const interview = await startInterview(id, req.user._id);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Interview started successfully.",
      data: formatInterview(interview),
    });
  } catch (error) {
    if (error.message === "Only pending interviews can be started.") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};

// COMPLETE INTERVIEW
export const completeInterviewController = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID.",
      });
    }

    const interview = await completeInterview(id, req.user._id);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Interview completed successfully.",
      data: formatInterview(interview),
    });
  } catch (error) {
    if (
      error.message ===
      "Only in-progress interviews can be completed." ||
      error.message ===
      "Quiz sessions must be completed through quiz evaluation."
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};

// ADD QUESTIONS
export const addQuestionsController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { questions } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID.",
      });
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one question.",
      });
    }

    if (questions.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Maximum 50 questions can be added at once.",
      });
    }

    const allowedTypes = [
      "mcq",
      "technical",
      "behavioral",
      "conceptual",
    ];

    const allowedDifficulties = ["easy", "medium", "hard"];

    const validQuestions = [];

    for (const question of questions) {
      if (
        !question ||
        typeof question !== "object" ||
        Array.isArray(question)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid question format.",
        });
      }

      if (
        typeof question.questionText !== "string" ||
        !question.questionText.trim() ||
        question.questionText.length > 2000
      ) {
        return res.status(400).json({
          success: false,
          message: "Every question must have valid question text.",
        });
      }

      if (!allowedTypes.includes(question.questionType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid question type.",
        });
      }

      const difficulty = question.difficulty || "medium";

      if (!allowedDifficulties.includes(difficulty)) {
        return res.status(400).json({
          success: false,
          message: "Invalid question difficulty.",
        });
      }

      let options = [];
      let correctAnswer = null;

      if (question.questionType === "mcq") {
        if (
          !Array.isArray(question.options) ||
          question.options.length < 2 ||
          question.options.length > 10 ||
          !question.options.every(
            (option) =>
              typeof option === "string" && option.trim()
          )
        ) {
          return res.status(400).json({
            success: false,
            message: "MCQs require 2 to 10 valid options.",
          });
        }

        options = question.options.map((option) => option.trim());

        if (
          typeof question.correctAnswer !== "string" ||
          !options.includes(question.correctAnswer.trim())
        ) {
          return res.status(400).json({
            success: false,
            message: "Correct answer must match one of the options.",
          });
        }

        correctAnswer = question.correctAnswer.trim();
      }

      validQuestions.push({
        questionText: question.questionText.trim(),
        questionType: question.questionType,
        options,
        correctAnswer,
        topic:
          typeof question.topic === "string"
            ? question.topic.trim()
            : "",
        difficulty,
      });
    }

    const interview = await addQuestionsToInterview(
      id,
      req.user._id,
      validQuestions
    );

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Questions added successfully.",
      data: formatInterview(interview),
    });
  } catch (error) {
    if (
      error.message ===
      "Questions can only be added to pending interviews."
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};

// SUBMIT ANSWER
export const submitAnswerController = async (req, res, next) => {
  try {
    const { userAnswer } = req.body;
    const { id, questionId } = req.params;

    if (
      typeof userAnswer !== "string" ||
      !userAnswer.trim() ||
      userAnswer.length > 5000
    ) {
      return res.status(400).json({
        success: false,
        message: "Answer must be a non-empty string of maximum 5000 characters.",
      });
    }

    if (!isValidId(id) || !isValidId(questionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID or question ID.",
      });
    }

    const result = await submitAnswer(
      id,
      req.user._id,
      questionId,
      userAnswer.trim()
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Interview or question not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Answer submitted successfully.",
      data: result,
    });
  } catch (error) {
    if (
      error.message ===
      "Answers can only be submitted to an in-progress interview." ||
      error.message === "Please select a valid option."
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};

// GET INTERVIEW QUESTIONS
export const getInterviewQuestionsController = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID.",
      });
    }

    const interview = await getInterviewById(id, req.user._id);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    const questions = interview.questions.map((question) => ({
      _id: question._id,
      questionText: question.questionText,
      questionType: question.questionType,
      options: question.options,
      topic: question.topic,
      difficulty: question.difficulty,
      userAnswer: question.userAnswer,
    }));

    return res.status(200).json({
      success: true,
      count: questions.length,
      data: questions,
    });
  } catch (error) {
    next(error);
  }
};

// EVALUATE QUIZ
export const evaluateQuizController = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID.",
      });
    }

    const result = await evaluateQuiz(id, req.user._id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Quiz evaluated successfully.",
      data: result,
    });
  } catch (error) {
    const validationErrors = [
      "Only quiz sessions can be evaluated.",
      "Only in-progress quizzes can be evaluated.",
      "This quiz has no questions.",
      "Please answer all questions before submitting.",
      "A question is missing its correct answer.",
      "Only in-progress or previously completed quizzes can be evaluated.",
    ];

    if (validationErrors.includes(error.message)) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};

// GET QUIZ RESULT
export const getQuizResultController = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID.",
      });
    }

    const result = await getQuizResult(id, req.user._id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Quiz result not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};


export const generateQuizController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { questionCount = 5 } = req.body || {};

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID.",
      });
    }

    if (
      !Number.isInteger(questionCount) ||
      questionCount < 1 ||
      questionCount > 20
    ) {
      return res.status(400).json({
        success: false,
        message: "Question count must be between 1 and 20.",
      });
    }

    const result = await generateQuizForInterview(
      id,
      req.user._id,
      questionCount
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Personalized quiz generated successfully.",
      data: result,
    });
  } catch (error) {
    const validationErrors = [
      "Quiz generation is only allowed for quiz sessions.",
      "Quiz can only be generated for pending sessions.",
      "Questions have already been generated for this quiz.",
      "Please upload and analyze your resume before generating a quiz.",
    ];

    if (validationErrors.includes(error.message)) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};



export const generatePersonalizedInterviewController = async (
  req,
  res,
  next
) => {
  try {
    const { interviewId } = req.params;

    const {
      questionCount = 5,
      matchReportId = null,
    } = req.body;

    const result = await generatePersonalizedInterview(
      interviewId,
      req.user._id,
      questionCount,
      matchReportId
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Interview session not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Personalized interview questions generated successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const evaluateInterviewAnswerController = async (
  req,
  res,
  next
) => {
  try {
    const { interviewId, questionId } = req.params;

    const result = await evaluateInterviewAnswer(
      interviewId,
      req.user._id,
      questionId
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Interview session not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Interview answer evaluated successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdaptiveInterviewDecisionController = async (
  req,
  res,
  next
) => {
  try {
    const { interviewId, questionId } = req.params;

    const result = await getAdaptiveInterviewDecision(
      interviewId,
      req.user._id,
      questionId
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Interview session not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Adaptive interview decision generated successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const generateFinalInterviewReportController = async (
  req,
  res,
  next
) => {
  try {
    const { interviewId } = req.params;

    const report = await generateFinalInterviewReport(
      interviewId,
      req.user._id
    );

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Interview session not found.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Interview report generated successfully.",
      data: report,
    });
  } catch (error) {
    next(error);
  }
};