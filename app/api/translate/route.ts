import { NextRequest, NextResponse } from "next/server";
import { buildSystemPrompt, Direction, Style } from "@/lib/prompt";
import { callModel } from "@/lib/llm";
import { isRateLimited } from "@/lib/rateLimit";

export const runtime = "nodejs";

const MAX_CHARS = 2000;
const DIRECTIONS: Direction[] = ["en-es", "es-en"];import { NextRequest, NextResponse } from "next/server";
import { buildSystemPrompt, Direction, Style } from "@/lib/prompt";
import { callModel } from "@/lib/llm";
import { isRateLimited } from "@/lib/rateLimit";

export const runtime = "nodejs";

const MAX_CHARS = 2000;
const DIRECTIONS: Direction[] = ["en-es", "es-en"];
const STYLES: Style[] = ["natural", "casual", "accurate"];
const RECIPIENTS = ["her", "him"] as const;

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "anonymous";
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (!text) {
    return NextResponse.json({ error: "Please enter a message to translate." }, { status: 400 });
  }
  if (text.length > MAX_CHARS) {
    return NextResponse.json({ error: `Messages must be ${MAX_CHARS} characters or fewer.` }, { status: 413 });
  }

  const direction = DIRECTIONS.includes(body.direction as Direction) ? (body.direction as Direction) : null;
  if (!direction) {
    return NextResponse.json({ error: "Unsupported translation direction." }, { status: 400 });
  }
  const style = STYLES.includes(body.style as Style) ? (body.style as Style) : "natural";
  const explain = body.explain === true;
  const recipient = body.recipient === "him" ? "him" : "her";

  try {
    const raw = await callModel(buildSystemPrompt(direction, style, explain, recipient), text);
    const { translation, explanation } = parseOutput(raw);
    return NextResponse.json({ translation, explanation });
  } catch (err) {
    console.error("Translation failed:", err);
    return NextResponse.json({ error: "Translation failed. Please try again." }, { status: 502 });
  }
}

function parseOutput(raw: string): { translation: string; explanation: string } {
  const cleaned = raw.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(cleaned); // throws on malformed output, caught by the caller
  if (typeof parsed.translation !== "string" || !parsed.translation.trim()) {
    throw new Error("Model returned no translation");
  }
  return {
    translation: parsed.translation.trim(),
    explanation: typeof parsed.explanation === "string" ? parsed.explanation.trim() : "",
  };
}

const STYLES: Style[] = ["natural", "casual", "accurate"];

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "anonymous";
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (!text) {
    return NextResponse.json({ error: "Please enter a message to translate." }, { status: 400 });
  }
  if (text.length > MAX_CHARS) {
    return NextResponse.json({ error: `Messages must be ${MAX_CHARS} characters or fewer.` }, { status: 413 });
  }

  const direction = DIRECTIONS.includes(body.direction as Direction) ? (body.direction as Direction) : null;
  if (!direction) {
    return NextResponse.json({ error: "Unsupported translation direction." }, { status: 400 });
  }
  const style = STYLES.includes(body.style as Style) ? (body.style as Style) : "natural";
  const explain = body.explain === true;

  try {
    const raw = await callModel(buildSystemPrompt(direction, style, explain), text);
    const { translation, explanation } = parseOutput(raw);
    return NextResponse.json({ translation, explanation });
  } catch (err) {
    console.error("Translation failed:", err);
    return NextResponse.json({ error: "Translation failed. Please try again." }, { status: 502 });
  }
}

function parseOutput(raw: string): { translation: string; explanation: string } {
  const cleaned = raw.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(cleaned); // throws on malformed output, caught by the caller
  if (typeof parsed.translation !== "string" || !parsed.translation.trim()) {
    throw new Error("Model returned no translation");
  }
  return {
    translation: parsed.translation.trim(),
    explanation: typeof parsed.explanation === "string" ? parsed.explanation.trim() : "",
  };
}
