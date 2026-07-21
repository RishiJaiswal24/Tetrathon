import { NextResponse } from "next/server";
import { callGeminiJSON, GeminiError } from "@/lib/gemini";
import {
  COMPARE_SYSTEM_PROMPT,
  buildComparePrompt,
  INVESTMENT_ANALYSIS_SYSTEM_PROMPT,
  buildInvestmentAnalysisPrompt,
} from "@/lib/prompts";
import { getCompanyData, YahooFinanceError } from "@/lib/yahooFinance";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const symbolA = (body?.symbolA || "").trim().toUpperCase();
  const symbolB = (body?.symbolB || "").trim().toUpperCase();

  if (!symbolA || !symbolB) {
    return NextResponse.json(
      { error: "symbolA and symbolB are both required." },
      { status: 400 }
    );
  }
  if (symbolA === symbolB) {
    return NextResponse.json(
      { error: "Choose two different companies to compare." },
      { status: 400 }
    );
  }

  try {
    const [companyA, companyB] = await Promise.all([
      getCompanyData(symbolA),
      getCompanyData(symbolB),
    ]);

    // Score each company first (independently, in parallel) so the
    // comparison summary can reference financial_health/investment_risk too.
    const [analysisA, analysisB] = await Promise.all([
      callGeminiJSON(INVESTMENT_ANALYSIS_SYSTEM_PROMPT, buildInvestmentAnalysisPrompt(companyA)),
      callGeminiJSON(INVESTMENT_ANALYSIS_SYSTEM_PROMPT, buildInvestmentAnalysisPrompt(companyB)),
    ]);

    const comparison = await callGeminiJSON(
      COMPARE_SYSTEM_PROMPT,
      buildComparePrompt(
        { ...companyA, ...analysisA && { financial_health_score: analysisA.financial_health_score, investment_risk_score: analysisA.investment_risk_score } },
        { ...companyB, ...analysisB && { financial_health_score: analysisB.financial_health_score, investment_risk_score: analysisB.investment_risk_score } }
      )
    );

    return NextResponse.json({
      companyA: { data: companyA, analysis: analysisA },
      companyB: { data: companyB, analysis: analysisB },
      comparison,
    });
  } catch (err) {
    if (err instanceof YahooFinanceError) {
      return NextResponse.json({ error: err.message }, { status: 502 });
    }
    if (err instanceof GeminiError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    console.error("investment compare route error:", err);
    return NextResponse.json(
      { error: "Failed to compare companies. Please try again." },
      { status: 500 }
    );
  }
}
