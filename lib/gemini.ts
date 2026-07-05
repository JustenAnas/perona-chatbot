import { GoogleGenerativeAI } from "@google/generative-ai";

if (!process.env.GEMINI_API_KEY) {
  console.warn("GEMINI_API_KEY is not set. Add it to your .env.local file.");
}

export const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

// Free tier as of mid-2026. gemini-2.0-flash was shut down June 1, 2026.
// Use gemini-2.5-flash-lite instead if you hit rate limits during testing/demo.
export const GEMINI_MODEL = "gemini-2.5-flash";