
import "dotenv/config";
import { analyzeResumeWithAI } from "../services/resume.ai.service.js";

const sampleResume = `
Tushar Sharma
Computer Science Engineering Student

Skills:
JavaScript, React, Node.js, Express.js, MongoDB, HTML, CSS.

Projects:
AI Interview Coach
Built a web application using React, Node.js, Express and MongoDB.
Implemented authentication and resume processing.

Education:
Bachelor of Technology in Computer Science Engineering.
2023 - 2027.

Certifications:
JavaScript Fundamentals.
`;

const testResumeAI = async () => {
  try {
    console.log("Testing AI resume analysis...");

    const profile = await analyzeResumeWithAI(sampleResume);

    console.log("\nExtracted Candidate Profile:\n");
    console.log(JSON.stringify(profile, null, 2));

    console.log("\nResume analysis successful!");
  } catch (error) {
    console.error("\nResume analysis failed:");
    console.error(error.message);
    process.exitCode = 1;
  }
};

testResumeAI();
