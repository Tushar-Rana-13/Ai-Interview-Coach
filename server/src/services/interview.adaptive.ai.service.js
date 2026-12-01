
import { z } from "zod";
import { generateAIResponse } from "./ai.service.js";

const adaptiveDecisionSchema = z.object({
  action: z.enum([
    "follow-up",
    "clarification",
    "deeper-exploration",
    "next-topic",
  ]),
  reasoning: z.string().min(1),
  followUpQuestion: z.string().nullable(),
  questionType: z
    .enum(["technical", "behavioral", "conceptual"])
    .nullable(),
  topic: z.string().nullable(),
  difficulty: z.enum(["easy", "medium", "hard"]).nullable(),
  evaluationCriteria: z.array(z.string()).max(5),
});

export const generateAdaptiveDecisionWithAI = async ({
  questionText,
  candidateAnswer,
  evaluation,
  evaluationCriteria,
  difficulty = "medium",
  previousFollowUps = 0,
}) => {
  if (
    !questionText ||
    typeof questionText !== "string" ||
    !candidateAnswer ||
    typeof candidateAnswer !== "string"
  ) {
    throw new Error("Question and candidate answer are required.");
  }

  if (!evaluation || !Array.isArray(evaluationCriteria)) {
    throw new Error("Evaluation data and criteria are required.");
  }

  if (
    !["easy", "medium", "hard"].includes(difficulty)
  ) {
    throw new Error("Invalid interview difficulty.");
  }

  const prompt = `
You are an experienced technical interviewer conducting
an adaptive interview.

Analyze the following information:

Original question:
${questionText}

Candidate answer:
${candidateAnswer}

Evaluation:
${JSON.stringify(evaluation)}

Evaluation criteria:
${JSON.stringify(evaluationCriteria)}

Interview difficulty:
${difficulty}

Previous follow-ups for this question:
${previousFollowUps}

Choose exactly one action:

1. follow-up:
Ask a relevant question to test an incomplete or partially
correct answer.

2. clarification:
Ask the candidate to clarify an ambiguous or unclear answer.

3. deeper-exploration:
Explore advanced concepts when the candidate demonstrates
good understanding.

4. next-topic:
Move on when the answer is sufficiently satisfactory.

Rules:
- Do not repeat the original question.
- Never invent candidate experience or knowledge.
- Base decisions on the answer and evaluation evidence.
- Do not ask unnecessary follow-ups.
- Maximum two follow-ups per original question.
- If previous follow-ups is 2 or more, choose next-topic.
- For next-topic, followUpQuestion, questionType, topic,
  and difficulty must be null and evaluationCriteria must
  be an empty array.
- For other actions, generate exactly one relevant question
  and provide its type, topic, difficulty and evaluation criteria.

IMPORTANT OUTPUT REQUIREMENTS:

Your response MUST contain ALL these fields:

{
  "action": "follow-up",
  "reasoning": "Explain why this action was selected.",
  "followUpQuestion": "Your generated question",
  "questionType": "technical",
  "topic": "Relevant topic",
  "difficulty": "medium",
  "evaluationCriteria": [
    "Criterion 1",
    "Criterion 2"
  ]
}

For next-topic decisions, use:

{
  "action": "next-topic",
  "reasoning": "Explain why the candidate is ready to move on.",
  "followUpQuestion": null,
  "questionType": null,
  "topic": null,
  "difficulty": null,
  "evaluationCriteria": []
}

The reasoning field is mandatory for EVERY action.

Do not omit any required field.
Return valid JSON only. Do not include Markdown.
`;

  const response = await generateAIResponse(prompt);

  const cleanedResponse = response
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  let parsedResponse;

  try {
    parsedResponse = JSON.parse(cleanedResponse);
  } catch {
    throw new Error("AI returned invalid adaptive decision JSON.");
  }

  const validation =
  adaptiveDecisionSchema.safeParse(parsedResponse);

if (!validation.success) {
  console.error(
    "Adaptive AI validation errors:",
    validation.error.issues
  );

  console.error(
    "Adaptive AI raw parsed response:",
    JSON.stringify(parsedResponse, null, 2)
  );

  throw new Error(
    "AI returned an invalid adaptive decision."
  );
}

  const decision = validation.data;

  if (decision.action === "next-topic") {
    if (
      decision.followUpQuestion !== null ||
      decision.questionType !== null ||
      decision.topic !== null ||
      decision.difficulty !== null ||
      decision.evaluationCriteria.length !== 0
    ) {
      throw new Error(
        "Invalid data returned for next-topic decision."
      );
    }
  } else {
    if (
      !decision.followUpQuestion ||
      !decision.questionType ||
      !decision.topic ||
      !decision.difficulty ||
      decision.evaluationCriteria.length === 0
    ) {
      throw new Error(
        "AI did not generate complete follow-up question data."
      );
    }
  }

  if (previousFollowUps >= 2 && decision.action !== "next-topic") {
    throw new Error(
      "Maximum follow-up limit reached."
    );
  }

  return decision;
};
