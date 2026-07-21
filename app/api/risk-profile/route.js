import { NextResponse } from "next/server";
import { callGeminiJSON, GeminiError } from "@/lib/gemini";
import { RISK_SYSTEM_PROMPT, buildRiskUserPrompt } from "@/lib/prompts";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import RiskAssessment from "@/models/RiskAssessment";

const REQUIRED_FIELDS = [
  "monthlyAmount",
  "goal",
  "horizon",
  "dropReaction",
  "experience",
  "preferredReturn",
];

const BANNED_TERMS = [
  "nifty",
  "sensex",
  "reliance",
  "tcs",
  "infosys",
  "hdfc bank",
  "tesla",
  "apple inc",
  "stock:",
];

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const missing = REQUIRED_FIELDS.filter(
    (f) => body[f] === undefined || body[f] === null || body[f] === ""
  );
  if (missing.length) {
    return NextResponse.json(
      { error: `Missing required answers: ${missing.join(", ")}` },
      { status: 400 }
    );
  }

  try {
    const result = await callGeminiJSON(
      RISK_SYSTEM_PROMPT,
      buildRiskUserPrompt(body)
    );
    const validated = validateRiskResponse(result);

    persistRiskAssessment(validated, body).catch((err) => {
      console.error("risk-profile persistence skipped:", err?.message || err);
    });

    return NextResponse.json(validated);
  } catch (err) {
    if (err instanceof GeminiError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    console.error("risk-profile route error:", err);
    return NextResponse.json(
      { error: "Failed to generate risk profile. Please try again." },
      { status: 500 }
    );
  }
}

async function persistRiskAssessment(validated, answersSnapshot) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return; // guest — never stored in the database

  await connectDB();
  await RiskAssessment.create({
    userId,
    riskLevel: validated.risk_level,
    confidence: validated.confidence,
    reason: validated.reason,
    recommendedAllocation: validated.recommended_allocation,
    expectedReturn: validated.expected_return,
    answersSnapshot,
  });
}

function validateRiskResponse(data) {
  const riskLevel = ["Low", "Medium", "High"].includes(data.risk_level)
    ? data.risk_level
    : "Medium";

  let allocation = Array.isArray(data.recommended_allocation)
    ? data.recommended_allocation.filter(
        (a) =>
          a &&
          typeof a.category === "string" &&
          !containsBannedTerm(a.category) &&
          Number.isFinite(Number(a.percentage))
      )
    : [];

  if (!allocation.length) {
    allocation = defaultAllocationFor(riskLevel);
  } else {
    // Normalize percentages to sum to 100
    const total = allocation.reduce((s, a) => s + Number(a.percentage), 0);
    if (total > 0 && Math.round(total) !== 100) {
      allocation = allocation.map((a) => ({
        category: a.category,
        percentage: Math.round((Number(a.percentage) / total) * 100),
      }));
    }
  }

  return {
    risk_level: riskLevel,
    confidence: clampNumber(data.confidence, 0, 100, 70),
    reason:
      typeof data.reason === "string"
        ? data.reason
        : "Based on your stated goals and reaction to market volatility.",
    recommended_allocation: allocation,
    expected_return:
      typeof data.expected_return === "string"
        ? data.expected_return
        : defaultReturnFor(riskLevel),
  };
}

function containsBannedTerm(text) {
  const lower = text.toLowerCase();
  return BANNED_TERMS.some((term) => lower.includes(term));
}

function defaultAllocationFor(riskLevel) {
  if (riskLevel === "Low")
    return [
      { category: "Debt Fund", percentage: 50 },
      { category: "Fixed Deposit", percentage: 30 },
      { category: "Liquid Fund", percentage: 20 },
    ];
  if (riskLevel === "High")
    return [
      { category: "Equity Mutual Fund", percentage: 50 },
      { category: "Index Fund", percentage: 30 },
      { category: "Gold ETF", percentage: 10 },
      { category: "Liquid Fund", percentage: 10 },
    ];
  return [
    { category: "Index Fund", percentage: 40 },
    { category: "Debt Fund", percentage: 30 },
    { category: "Gold ETF", percentage: 20 },
    { category: "Liquid Fund", percentage: 10 },
  ];
}

function defaultReturnFor(riskLevel) {
  if (riskLevel === "Low") return "5-7% annually";
  if (riskLevel === "High") return "12-15% annually";
  return "8-11% annually";
}

function clampNumber(value, min, max, fallback) {
  const n = Number(value);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}
