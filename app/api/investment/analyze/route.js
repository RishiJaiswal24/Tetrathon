import { NextResponse } from "next/server";
import { callGeminiJSON, GeminiError } from "@/lib/gemini";
import {
  INVESTMENT_ANALYSIS_SYSTEM_PROMPT,
  buildInvestmentAnalysisPrompt,
  COMPATIBILITY_SYSTEM_PROMPT,
  buildCompatibilityPrompt,
  NEWS_SENTIMENT_SYSTEM_PROMPT,
  buildNewsSentimentPrompt,
} from "@/lib/prompts";
import { getCompanyData } from "@/lib/yahooFinance";
import { auth } from "@/lib/auth";
import { getUserFinancialProfile } from "@/services/investmentAnalyzerService";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const symbol = (body?.symbol || "").trim().toUpperCase();
  if (!symbol) {
    return NextResponse.json({ error: "symbol is required." }, { status: 400 });
  }

  try {
    const companyData = await getCompanyData(symbol);

    const session = await auth();
    const userId = session?.user?.id || null;
    const userProfile = userId ? await getUserFinancialProfile(userId) : null;

    // Core analysis and news sentiment are independent Gemini calls — run
    // them in parallel. Compatibility depends on the core analysis result,
    // so it runs after.
    const [analysis, newsSentiment] = await Promise.all([
      callGeminiJSON(
        INVESTMENT_ANALYSIS_SYSTEM_PROMPT,
        buildInvestmentAnalysisPrompt(companyData)
      ),
      companyData.news?.length
        ? callGeminiJSON(NEWS_SENTIMENT_SYSTEM_PROMPT, buildNewsSentimentPrompt(companyData)).catch(
            (err) => {
              console.error("news sentiment analysis failed (non-fatal):", err.message);
              return null;
            }
          )
        : Promise.resolve(null),
    ]);

    let compatibility = null;
    if (userProfile) {
      try {
        compatibility = await callGeminiJSON(
          COMPATIBILITY_SYSTEM_PROMPT,
          buildCompatibilityPrompt(userProfile, {
            symbol: companyData.symbol,
            name: companyData.name,
            valuation: companyData.valuation,
            fundamentals: companyData.fundamentals,
            financial_health_score: analysis.financial_health_score,
            investment_risk_score: analysis.investment_risk_score,
          })
        );
      } catch (err) {
        console.error("compatibility scoring failed (non-fatal):", err.message);
      }
    }

    return NextResponse.json({
      symbol: companyData.symbol,
      name: companyData.name,
      analysis,
      newsSentiment,
      compatibility,
      hasUserProfile: Boolean(userProfile),
    });
  } catch (err) {
    if (err instanceof GeminiError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    console.error("investment analyze route error:", err);
    return NextResponse.json(
      { error: "Failed to generate AI analysis. Please try again." },
      { status: 500 }
    );
  }
}
