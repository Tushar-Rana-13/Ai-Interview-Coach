
import { z } from "zod";
import { generateAIResponse } from "./ai.service.js";

const reportAIResponseSchema = z.object({
  summary: z.string().min(1),

  strengths: z.array(z.string()).min(1),

  weaknesses: z.array(z.string()),

  topicsToRevise: z.array(z.string()),

  bestAnswer: z.object({
    question: z.string().min(1),
    answer: z.string().min(1),
    feedback: z.string().min(1),
    suggestedImprovement: z.string(),
  }),

  weakestAnswer: z.object({
    question: z.string().min(1),
    answer: z.string().min(1),
    feedback: z.string().min(1),
    suggestedImprovement: z.string(),
  }),

  improvementRoadmap: z.array(
    z.object({
      topic: z.string().min(1),
      priority: z.enum(["high", "medium", "low"]),
      action: z.string().min(1),
    })
  ),
});

export const generateInterviewReportWithAI = async ({
  interviewType,
  difficulty,
  answerEvaluations,
}) => {
  if (
    !Array.isArray(answerEvaluations) ||
    answerEvaluations.length === 0
  ) {
    throw new Error(
      "At least one evaluated answer is required."
    );
  }

  const prompt = `
You are an experienced technical interviewer and career coach.

Analyze the candidate's completed interview performance.

Interview type: ${interviewType}
Interview difficulty: ${difficulty}

Evaluated answers:
${JSON.stringify(answerEvaluations, null, 2)}

Generate a professional interview report.

Requirements:

1. Summary:
Write an honest overall assessment of the candidate.

2. Strengths:
Identify demonstrated technical and communication strengths.
Use evidence from actual answers.

3. Weaknesses:
Identify specific areas where answers were incomplete,
incorrect, unclear, or lacking depth.

4. Topics to revise:
Suggest relevant technical or conceptual topics.

5. Best answer:
Select the answer that demonstrates the strongest performance.
Explain why it was strong.

6. Weakest answer:
Select the answer that needs the most improvement.
Explain what was missing.

7. Improvement roadmap:
Provide practical and actionable learning recommendations.
Assign high, medium, or low priority.

Important rules:
- Use only evidence from the supplied answers and evaluations.
- Do not invent candidate experience or skills.
- Do not invent numerical scores.
- Do not assume the candidate lacks a skill simply because
  it was not discussed.
- Keep recommendations relevant to the interview.
- Return valid JSON only, without Markdown.

Required JSON structure:

{
  "summary": "Overall assessment",
  "strengths": ["Strength 1"],
  "weaknesses": ["Weakness 1"],
  "topicsToRevise": ["Topic 1"],
  "bestAnswer": {
    "question": "Original question",
    "answer": "Candidate answer",
    "feedback": "Why this answer was strong",
    "suggestedImprovement": "How it could be improved"
  },
  "weakestAnswer": {
    "question": "Original question",
    "answer": "Candidate answer",
    "feedback": "What was missing",
    "suggestedImprovement": "How it could be improved"
  },
  "improvementRoadmap": [
    {
      "topic": "Topic name",
      "priority": "high",
      "action": "Specific recommended activity"
    }
  ]
}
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
    throw new Error(
      "AI returned invalid interview report JSON."
    );
  }

  const validation =
    reportAIResponseSchema.safeParse(parsedResponse);

  if (!validation.success) {
    console.error(
      "Interview report validation errors:",
      validation.error.issues
    );

    throw new Error(
      "AI returned an invalid interview report."
    );
  }

  return validation.data;
};
