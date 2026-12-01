
import "dotenv/config";
import { generateQuizWithAI } from "../services/quiz.ai.service.js";

const sampleProfile = {
  summary: "Computer Science Engineering student interested in MERN stack development.",
  skills: [
    "JavaScript",
    "React",
    "Node.js",
    "Express.js",
    "MongoDB",
    "HTML",
    "CSS",
  ],
  projects: [
    {
      name: "AI Interview Coach",
      description: "An interview preparation application.",
      technologies: ["React", "Node.js", "Express.js", "MongoDB"],
      responsibilities: [
        "Implemented authentication",
        "Implemented resume processing",
      ],
    },
  ],
  experience: [],
  education: [
    {
      institution: "",
      degree: "Bachelor of Technology",
      field: "Computer Science Engineering",
      startYear: "2023",
      endYear: "2027",
    },
  ],
  certifications: [],
};

const testQuizAI = async () => {
  try {
    console.log("Generating personalized quiz...\n");

    const questions = await generateQuizWithAI(
      sampleProfile,
      "medium",
      5
    );

    console.log(JSON.stringify(questions, null, 2));

    console.log("\nQuiz generation successful!");
  } catch (error) {
    console.error("\nQuiz generation failed:");
    console.error(error.message);
    process.exitCode = 1;
  }
};

testQuizAI();
