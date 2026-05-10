const express = require("express");
const cors    = require("cors");
const path    = require("path");

const app = express();
app.use(cors());
app.use(express.json({ limit: "20mb" }));   // allow large base64 images

// Serve all static files from same directory
app.use(express.static(path.join(__dirname)));

// ── Your Gemini API key ──────────────────────────────
const API_KEY = "AIzaSyDH2GlPxUVofkhC5U9mf1s0JrDAYFmN_T0";
const GEMINI_MODEL = "gemini-2.0-flash";    // supports text + vision

// ── Chat endpoint (text + optional image) ────────────
app.post("/chat", async (req, res) => {
    try {
        const { message, imageData, imageMime } = req.body;

        // Build the parts array — text is always present
        const parts = [];

        // If an image was attached, add it FIRST (Gemini prefers image before text)
        if (imageData) {
            parts.push({
                inline_data: {
                    mime_type: imageMime || "image/jpeg",
                    data: imageData          // pure base64, no "data:…" prefix
                }
            });
        }

        // Add text message (fall back to a generic prompt if user sent only image)
        parts.push({ text: message || "Describe this image in detail." });

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=AIzaSyAp1hMLtTfNsPUPsBcKatQwWc1zlRENSMA`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [{ role: "user", parts }]
                })
            }
        );

        const data = await response.json();

        let reply = "No response";
        if (
            data.candidates &&
            data.candidates.length > 0 &&
            data.candidates[0].content &&
            data.candidates[0].content.parts
        ) {
            reply = data.candidates[0].content.parts[0].text;
        } else if (data.error) {
            reply = `API Error: ${data.error.message}`;
        }

        res.json({ reply });

    } catch (error) {
        console.error("Server error:", error);
        res.json({ reply: "Server Error: " + error.message });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
