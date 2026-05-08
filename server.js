const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// =======================
// 1. CONFIG (FIX HERE)
// =======================
const API_KEY = process.env.GEMINI_API_KEY;

// ✅ IMPORTANT: correct working model
const MODEL = "gemini-2.5-flash";

// =======================
// 2. CHAT API ROUTE
// =======================
app.post("/api/chat", async (req, res) => {
  try {
    const message = req.body.message;

    if (!message) {
      return res.status(400).json({ reply: "Message is required" });
    }

    // =======================
    // 3. CALL GEMINI API
    // =======================
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: message }],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    console.log("Gemini Response:", JSON.stringify(data, null, 2));

    // =======================
    // 4. HANDLE ERRORS (IMPORTANT)
    // =======================
    if (!response.ok) {
      if (response.status === 503) {
        return res.json({
          reply: "AI is busy right now. Please try again in a few seconds.",
        });
      }

      return res.status(500).json({
        reply: data?.error?.message || "Gemini API error",
      });
    }

    // =======================
    // 5. EXTRACT RESPONSE TEXT
    // =======================
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!reply) {
      return res.status(500).json({
        reply: "No response from AI",
      });
    }

    // =======================
    // 6. SEND RESPONSE TO FRONTEND
    // =======================
    res.json({ reply });

  } catch (error) {
    console.log("SERVER ERROR:", error.message);

    res.status(500).json({
      reply: "Server error",
    });
  }
});

// =======================
// 7. START SERVER
// =======================
app.listen(5000, () => {
  console.log("Server running on port 5000");
});