import { NextResponse } from "next/server";
import { callGeminiJSON, GeminiError } from "@/lib/gemini";
import { CREDIT_SYSTEM_PROMPT, buildCreditUserPrompt } from "@/lib/prompts";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import CreditScoreHistory from "@/models/CreditScoreHistory";

const REQUIRED_FIELDS = [
  "age",
  "occupation",
  "monthlyIncome",
  "cityTier",
  "rechargeFrequency",
  "avgRechargeAmount",
  "upiTransactions",
  "billsOnTime",
  "electricityBill",
  "waterBill",
  "gasBill",
  "ecommerceOrders",
  "avgMonthlySpending",
  "monthlySavings",
  "existingLoans",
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
      { error: `Missing required fields: ${missing.join(", ")}` },
      { status: 400 }
    );
  }

  try {
    const result = await callGeminiJSON(
      CREDIT_SYSTEM_PROMPT,
      buildCreditUserPrompt(body)
    );

    const validated = validateCreditResponse(result);

    persistCreditScore(validated, body).catch((err) => {
      console.error("credit-score persistence skipped:", err?.message || err);
    });

    return NextResponse.json(validated);
  } catch (err) {
    if (err instanceof GeminiError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    console.error("credit-score route error:", err);
    return NextResponse.json(
      { error: "Failed to generate credit assessment. Please try again." },
      { status: 500 }
    );
  }
}

async function persistCreditScore(validated, formSnapshot) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return; // guest — never stored in the database

  await connectDB();
  await CreditScoreHistory.create({
    userId,
    score: validated.credit_score,
    category: validated.credit_category,
    topFactors: validated.top_3_factors,
    improvementPath: validated.improvement_path,
    summary: validated.summary,
    formSnapshot,
  });
}

function validateCreditResponse(data) {
  const score = clampNumber(data.credit_score, 0, 100, 50);
  const category =
    ["Excellent", "Good", "Fair", "Poor", "Very Poor"].includes(
      data.credit_category
    )
      ? data.credit_category
      : deriveCategory(score);

  return {
    credit_score: Math.round(score),
    credit_category: category,
    top_3_factors: Array.isArray(data.top_3_factors)
      ? data.top_3_factors.slice(0, 3)
      : ["Insufficient data to determine factors"],
    improvement_path: Array.isArray(data.improvement_path)
      ? data.improvement_path.slice(0, 5)
      : ["Maintain consistent bill payments", "Increase monthly savings"],
    summary:
      typeof data.summary === "string"
        ? data.summary
        : "Your score reflects your overall financial and digital behaviour patterns.",
  };
}

function clampNumber(value, min, max, fallback) {
  const n = Number(value);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function deriveCategory(score) {
  if (score >= 80) return "Excellent";
  if (score >= 65) return "Good";
  if (score >= 50) return "Fair";
  if (score >= 35) return "Poor";
  return "Very Poor";
}
