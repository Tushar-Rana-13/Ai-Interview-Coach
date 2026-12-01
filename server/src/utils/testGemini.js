
import "dotenv/config";
import { generateAIResponse } from "../services/ai.service.js";

const testGemini = async () => {
  try {
    console.log("Testing Gemini API...");

    const response = await generateAIResponse(
      "Explain JavaScript closures in exactly three sentences."
    );

    console.log("\nGemini Response:\n");
    console.log(response);

    console.log("\nGemini API connection successful!");
  } catch (error) {
    console.error("\nGemini API test failed:");
    console.error(error.message);
    process.exitCode = 1;
  }
};

testGemini();
