
import Interview from "../models/interview.model.js";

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

  question.userAnswer = userAnswer;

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
