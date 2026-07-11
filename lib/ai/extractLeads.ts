import { buildPrompt } from "./prompt";
import { sanitizeRecord } from "../validators";
import { BatchResult } from "../types";

const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent";

function parseJsonResponse(text: string): unknown {
  let cleaned = text.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned
      .replace(/^```(?:json)?\s*\n?/, "")
      .replace(/\n?```\s*$/, "")
      .trim();
  }
  return JSON.parse(cleaned);
}

async function callGemini(prompt: string): Promise<any> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set");

  const res = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.1,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error ${res.status}: ${errText}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Empty response from Gemini");

  return parseJsonResponse(text);
}

/**
 * Extracts CRM records from a single batch of raw CSV rows.
 * Retries once on failure (network error, bad JSON, etc).
 */
export async function extractBatch(
  rows: Record<string, any>[]
): Promise<BatchResult> {
  const prompt = buildPrompt(rows);

  let raw: any;
  try {
    raw = await callGemini(prompt);
  } catch (err) {
    // one retry
    try {
      raw = await callGemini(prompt);
    } catch (err2: any) {
      // total failure for this batch — mark all rows as skipped
      return {
        imported: [],
        skipped: rows.map((_, i) => ({
          row: i,
          reason: `AI extraction failed: ${err2?.message || "unknown error"}`,
        })),
      };
    }
  }

  const imported: BatchResult["imported"] = [];
  const skipped: BatchResult["skipped"] = Array.isArray(raw?.skipped)
    ? raw.skipped
    : [];

  if (Array.isArray(raw?.imported)) {
    for (const rec of raw.imported) {
      const clean = sanitizeRecord(rec);
      if (clean) {
        imported.push(clean);
      } else {
        skipped.push({ row: -1, reason: "Failed validation after AI extraction" });
      }
    }
  }

  return { imported, skipped };
}
