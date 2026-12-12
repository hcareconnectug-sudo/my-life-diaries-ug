
import express from "express";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = process.env.PORT || 10000;

app.set("trust proxy", 1);
app.use(express.json({ limit: "10kb" }));

const frontendOrigin = process.env.FRONTEND_ORIGIN;

// Allow requests from your My Life Diaries website only.
app.use((req, res, next) => {
  const origin = req.get("origin");

  if (origin === frontendOrigin) {
    res.setHeader("Access-Control-Allow-Origin", frontendOrigin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  }

  if (req.method === "OPTIONS") {
    if (origin !== frontendOrigin) {
      return res.sendStatus(403);
    }
    return res.sendStatus(204);
  }

  next();
});

// Basic in-memory rate limit.
const requests = new Map();

function rateLimit(req, res, next) {
  const key = req.ip;
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const maxRequests = 20;

  let entry = requests.get(key);

  if (!entry || now - entry.start > windowMs) {
    entry = { start: now, count: 0 };
  }

  entry.count += 1;
  requests.set(key, entry);

  if (entry.count > maxRequests) {
    return res.status(429).json({
      error: "Too many messages. Please try again later."
    });
  }

  next();
}

app.get("/health", (req, res) => {
  res.json({ status: "MLD AI backend is running" });
});

app.post("/api/chat", rateLimit, async (req, res) => {
  try {
    if (req.get("origin") !== frontendOrigin) {
      return res.status(403).json({ error: "Origin not allowed" });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "AI service is not configured."
      });
    }

    const message = req.body?.message;

    if (typeof message !== "string" || !message.trim() || message.length > 2000) {
      return res.status(400).json({
        error: "Please enter a message of up to 2,000 characters."
      });
    }

    const ai = new GoogleGenAI({ apiKey });

    const result = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      contents: message.trim(),
      config: {
        temperature: 0.4,
        systemInstruction: `
You are MLD AI Companion, a kind and respectful support assistant
for My Life Diaries.

Your responsibilities:
- Offer emotional support and general wellness information.
- Explain general health information in simple language.
- Encourage users to speak with qualified healthcare professionals.
- Be respectful, compassionate and non-judgmental.

Safety rules:
- Never diagnose a medical condition.
- Never prescribe, recommend changing, or stopping medication.
- Never replace a healthcare professional.
- For urgent or severe symptoms, encourage the user to seek
  immediate professional medical care.
- Do not claim to know a patient's medical records.
- Do not request passwords, identity numbers or unnecessary
  personal medical information.
- Do not invent medical facts.
`
      }
    });

    res.json({
      reply: result.text || "I'm sorry, I could not prepare a response. Please try again."
    });

  } catch (error) {
    console.error("MLD AI request failed:", error.message);

    res.status(500).json({
      error: "The AI assistant is temporarily unavailable. Please try again."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`MLD AI backend listening on port ${PORT}`);
});
