const fs = require("fs/promises");
const path = require("path");

let pdfParse = null;
try {
  // Optional dependency: if unavailable we gracefully fallback to filename/body heuristics.
  // eslint-disable-next-line global-require
  pdfParse = require("pdf-parse");
} catch (error) {
  pdfParse = null;
}

const KNOWN_SKILLS = [
  "java",
  "javascript",
  "typescript",
  "react",
  "node",
  "node.js",
  "express",
  "mongodb",
  "sql",
  "mysql",
  "postgresql",
  "python",
  "django",
  "flask",
  "aws",
  "docker",
  "kubernetes",
  "redis",
  "git",
  "html",
  "css",
  "tailwind",
  "next.js",
  "graphql",
  "rest api",
  "machine learning",
  "data science"
];

const KNOWN_ROLES = [
  "frontend developer",
  "backend developer",
  "full stack developer",
  "software engineer",
  "web developer",
  "data analyst",
  "data scientist",
  "devops engineer",
  "mobile developer",
  "ui ux designer"
];

const KNOWN_KEYWORDS = [
  "api",
  "database",
  "microservices",
  "cloud",
  "testing",
  "agile",
  "ci cd",
  "oauth",
  "authentication",
  "performance",
  "scalability"
];

const normalizeToken = (value) => String(value || "").trim().toLowerCase();

const extractMatches = (text, dictionary) => {
  const normalized = normalizeToken(text);
  if (!normalized) return [];
  return dictionary.filter((entry) => normalized.includes(entry)).map((entry) => {
    if (entry === "node.js") return "Node.js";
    if (entry === "next.js") return "Next.js";
    if (entry === "rest api") return "REST API";
    if (entry === "ci cd") return "CI/CD";
    return entry
      .split(" ")
      .map((chunk) => chunk.charAt(0).toUpperCase() + chunk.slice(1))
      .join(" ");
  });
};

const parsePdfText = async (absoluteFilePath) => {
  if (!pdfParse) return "";
  try {
    const fileBuffer = await fs.readFile(absoluteFilePath);
    const parsed = await pdfParse(fileBuffer);
    return parsed?.text || "";
  } catch (error) {
    return "";
  }
};

const analyzeResume = async ({ absoluteFilePath, originalName = "", fallbackText = "" }) => {
  const textFromPdf = await parsePdfText(absoluteFilePath);
  const combinedText = [originalName, fallbackText, textFromPdf].filter(Boolean).join(" ").toLowerCase();

  const skills = [...new Set(extractMatches(combinedText, KNOWN_SKILLS))];
  const roles = [...new Set(extractMatches(combinedText, KNOWN_ROLES))];
  const keywords = [...new Set(extractMatches(combinedText, KNOWN_KEYWORDS))];

  return {
    skills,
    roles,
    keywords,
    extractedAt: new Date(),
    source: path.basename(absoluteFilePath)
  };
};

module.exports = {
  analyzeResume
};
