
import { GoogleGenAI } from "@google/genai";

const getAIClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing from environment variables.");
  }

  return new GoogleGenAI({ apiKey });
};

export const generateAIResponse = async (prompt) => {
  if (typeof prompt !== "string" || !prompt.trim()) {
    throw new Error("A valid prompt is required.");
  }

  const model = process.env.GEMINI_MODEL;

  if (!model) {
    throw new Error("GEMINI_MODEL is missing from environment variables.");
  }

  const ai = getAIClient();

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
  });

  const generatedText = response.text;

  if (!generatedText || !generatedText.trim()) {
    throw new Error("Gemini returned an empty response.");
  }

  return generatedText.trim();
};
