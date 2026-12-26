import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import JSZip from "jszip";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

const app = express();
app.use(express.json({ limit: "2mb" }));

// Shared server-side Gemini client
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(getGeminiClient()),
  });
});

// Download full project source code as a ZIP archive (excludes secrets and build artifacts)
const EXCLUDED_ENTRIES = new Set([
  "node_modules",
  "dist",
  "target",
  ".git",
  ".env",
  ".env.local",
  ".aistudio",
  "bun.lock",
]);

function addDirectoryToZip(zip: JSZip, rootDir: string, currentDir: string) {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  for (const entry of entries) {
    if (EXCLUDED_ENTRIES.has(entry.name)) continue;
    if (entry.name.startsWith(".env") && entry.name !== ".env.example") continue;
    const fullPath = path.join(currentDir, entry.name);
    const relPath = path.relative(rootDir, fullPath).replace(/\\/g, "/");
    if (entry.isDirectory()) {
      addDirectoryToZip(zip, rootDir, fullPath);
    } else if (entry.isFile()) {
      const data = fs.readFileSync(fullPath);
      zip.file(relPath, data);
    }
  }
}

app.get("/api/download-source", async (_req, res) => {
  try {
    const zip = new JSZip();
    addDirectoryToZip(zip, __dirname, __dirname);

    if (!zip.file("README.md")) {
      zip.file(
        "README.md",
        [
          "# OccuMed Analytics",
          "",
          "Advanced Occupational Health Examination Management & Analytics Dashboard (English LTR / Persian RTL).",
          "",
          "## Quick Start",
          "1. `npm install`",
          "2. Copy `.env.example` to `.env` and set `GEMINI_API_KEY` (optional — offline clinical rule engine works without it).",
          "3. `npm run dev`",
          "4. Open `http://localhost:3000`",
          "",
          "## Production Build",
          "- `npm run build`",
          "- `NODE_ENV=production npm start`",
          "",
        ].join("\n")
      );
    }

    const buffer = await zip.generateAsync({
      type: "nodebuffer",
      compression: "DEFLATE",
      compressionOptions: { level: 6 },
    });

    res.setHeader("Content-Type", "application/zip");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="OccuMed_Analytics_Source.zip"'
    );
    res.setHeader("Content-Length", String(buffer.length));
    res.send(buffer);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to archive project files.";
    res.status(500).json({ error: message });
  }
});

// Server-side AI Occupational Health Analysis endpoint
// Accepts strictly anonymized aggregate statistics only — zero employee PII
app.post("/api/ai/analyze", async (req, res) => {
  try {
    const { anonymizedSummary, language, authorized } = req.body ?? {};

    if (authorized !== true) {
      res.status(403).json({
        error: "Explicit user authorization is required before transmitting anonymized data to external AI services.",
      });
      return;
    }

    if (!anonymizedSummary || typeof anonymizedSummary !== "object") {
      res.status(400).json({ error: "Invalid anonymized summary payload." });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "GEMINI_API_KEY is not configured on the server. Configure it in Settings > Secrets, or use the Local Clinical Rule Engine mode.",
      });
      return;
    }

    const targetLang = language === "fa" ? "Persian (Farsi)" : "English";

    const systemInstruction = `You are a board-certified Occupational Medicine Physician, Industrial Epidemiologist, and HSE Clinical Advisor.
You are analyzing strictly anonymized, aggregated occupational health examination statistics.
Follow these strict clinical and methodological rules:
1. NEVER invent or fabricate any counts, percentages, laboratory values, or diagnoses not present in the provided statistical summary.
2. CLEARLY distinguish between screening findings, statistical associations, and confirmed clinical diagnoses.
3. NEVER claim causation based solely on cross-sectional statistical associations between occupational exposure and medical findings.
4. Emphasize that automated prioritization supports triage and NEVER replaces clinical judgment by a licensed occupational medicine physician.
5. Write the entire JSON values cleanly in ${targetLang}. Use formal, precise occupational medicine terminology suitable for HSE directors, occupational physicians, and executive management.
6. Return valid JSON strictly conforming to the schema.`;

    const promptText = `Analyze the following anonymized occupational health examination statistical summary and produce a comprehensive 7-section occupational health analytical report in ${targetLang}:

${JSON.stringify(anonymizedSummary, null, 2)}

Provide concrete, data-grounded insights referencing only the actual numbers, departments, exposures, and abnormality rates provided above.`;

    const responseSchema = {
      type: "object",
      properties: {
        overallAssessment: {
          type: "string",
          description: "Section A: Overall Health Assessment summarizing general workforce health status.",
        },
        keyMedicalFindings: {
          type: "array",
          items: {
            type: "object",
            properties: {
              indicator: { type: "string" },
              prevalenceSummary: { type: "string" },
              classificationType: {
                type: "string",
                description: "Screening Finding or Statistical Pattern",
              },
              clinicalNote: { type: "string" },
            },
            required: ["indicator", "prevalenceSummary", "classificationType", "clinicalNote"],
          },
          description: "Section B: Key Medical Findings.",
        },
        departmentalRiskAnalysis: {
          type: "array",
          items: {
            type: "object",
            properties: {
              department: { type: "string" },
              riskLevel: { type: "string" },
              summary: { type: "string" },
              notableIndicators: { type: "array", items: { type: "string" } },
            },
            required: ["department", "riskLevel", "summary", "notableIndicators"],
          },
          description: "Section C: Departmental Risk Analysis.",
        },
        occupationalRiskAssessment: {
          type: "string",
          description:
            "Section D: Occupational Health Risk Assessment analyzing potential exposure-finding relationships while explicitly avoiding causal claims from observational statistics.",
        },
        priorityFindings: {
          type: "array",
          items: {
            type: "object",
            properties: {
              priority: {
                type: "string",
                enum: ["Urgent Clinical Review", "High Priority", "Moderate Priority", "Low Priority"],
              },
              title: { type: "string" },
              affectedSummary: { type: "string" },
              rationale: { type: "string" },
              recommendedAction: { type: "string" },
            },
            required: ["priority", "title", "affectedSummary", "rationale", "recommendedAction"],
          },
          description: "Section E: Priority Findings classified into Low, Moderate, High, Urgent Clinical Review.",
        },
        recommendations: {
          type: "object",
          properties: {
            employeeFollowUp: { type: "array", items: { type: "string" } },
            periodicExams: { type: "array", items: { type: "string" } },
            workplaceInterventions: { type: "array", items: { type: "string" } },
            ergonomicImprovements: { type: "array", items: { type: "string" } },
            noiseMonitoring: { type: "array", items: { type: "string" } },
            respiratoryProtection: { type: "array", items: { type: "string" } },
            healthPromotion: { type: "array", items: { type: "string" } },
            preventivePrograms: { type: "array", items: { type: "string" } },
          },
          required: [
            "employeeFollowUp",
            "periodicExams",
            "workplaceInterventions",
            "ergonomicImprovements",
            "noiseMonitoring",
            "respiratoryProtection",
            "healthPromotion",
            "preventivePrograms",
          ],
          description: "Section F: Practical Occupational Health Recommendations across all 8 domains.",
        },
        managementSummary: {
          type: "string",
          description: "Section G: Concise Executive Management Summary for leadership and HSE managers.",
        },
        methodologicalDisclaimer: {
          type: "string",
          description:
            "Explicit distinction between screening findings, statistical associations, and confirmed clinical diagnoses, noting physician judgment is required.",
        },
      },
      required: [
        "overallAssessment",
        "keyMedicalFindings",
        "departmentalRiskAnalysis",
        "occupationalRiskAssessment",
        "priorityFindings",
        "recommendations",
        "managementSummary",
        "methodologicalDisclaimer",
      ],
    };

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: promptText,
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: responseSchema,
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: "AI service returned an empty response." });
      return;
    }

    const parsed = JSON.parse(rawText);
    res.json({
      source: "ai",
      generatedAt: new Date().toISOString(),
      language: language === "fa" ? "fa" : "en",
      report: parsed,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to generate AI clinical report.";
    const status =
      message.includes("429") || message.includes("RESOURCE_EXHAUSTED")
        ? 429
        : message.includes("403") || message.includes("PERMISSION_DENIED") || message.includes("API_KEY_INVALID")
          ? 403
          : 500;
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`OccuMed Analytics server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
