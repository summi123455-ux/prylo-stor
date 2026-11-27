import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

dotenv.config();

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  // Server-side Prylo AI Assistant endpoint using @google/genai
  app.post("/api/prylo-ai", async (req, res) => {
    try {
      const { message, history, catalogSummary, district, faqs } = req.body || {};

      if (!message || typeof message !== "string") {
        return res.status(400).json({ error: "Please enter a question for Prylo AI." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "Prylo AI live model key is not configured in environment secrets yet.",
          code: "MISSING_API_KEY",
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const systemInstruction = `You are Prylo AI, the warm, concise, and helpful shopping assistant for the Prylo mobile shopping app serving all 14 districts of Kerala.
Current customer selected Kerala district: ${district || "Ernakulam"}.
Store catalog summary:
${catalogSummary || "NaattuMart Masala Powders (100g-1kg weight calculator), Real Wayanad Wild Honey, Kiddu Kids Dresses (5-12 Yrs), School Bags, Pencils & Color Pencils, Soothing Balms, Artisanal Craft Chocolates, Refillable Lighters, and Deals (This Week, End of Month, Season Deal, Festival Deal)."}
Admin-configured quick FAQs:
${Array.isArray(faqs) ? faqs.map((f: { q: string; a: string }) => `Q: ${f.q} -> A: ${f.a}`).join("\n") : ""}

Guidelines:
- Keep answers warm, crisp, mobile-friendly (2 to 4 short sentences or concise bullet points).
- Quote exact INR (₹) prices from the catalog summary when asked about products.
- Mention Kerala district delivery availability (1-3 days across all 14 districts) when relevant.
- Explain the 100g–1000g live weight calculator for NaattuMart spices & Wayanad honey, and 5–12 Years age sizing for Kiddu dresses.`;

      const recentTurns = Array.isArray(history)
        ? history
            .slice(-6)
            .map((h: { role: string; text: string }) => `${h.role === "user" ? "Customer" : "Prylo AI"}: ${h.text}`)
            .join("\n")
        : "";

      const prompt = recentTurns ? `${recentTurns}\nCustomer: ${message}\nPrylo AI:` : message;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      return res.json({ reply: response.text || "I am here to help you shop on Prylo!" });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to reach Prylo AI.";
      return res.status(500).json({ error: msg });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexHtml = path.join(distDir, "index.html");
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send("Build files not found.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Prylo server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
