import { connectDB } from "@/lib/mongodb";
import CreditScoreHistory from "@/models/CreditScoreHistory";
import RiskAssessment from "@/models/RiskAssessment";

/**
 * Pulls together everything we already know about an authenticated user
 * from their prior use of the Credit Assessment and Investment Advisor
 * modules, so the Investment Analyzer's AI guidance is personalized rather
 * than generic. Guests have no server-side profile — the caller should
 * simply pass `null` and the prompts fall back to generic (but still
 * clearly-labeled) guidance.
 *
 * Returns `null` if there's no history yet (new user) rather than throwing,
 * since "no assessment done yet" is an expected, valid state.
 */
export async function getUserFinancialProfile(userId) {
  if (!userId) return null;

  try {
    await connectDB();

    const [latestCredit, latestRisk] = await Promise.all([
      CreditScoreHistory.findOne({ userId }).sort({ createdAt: -1 }).lean(),
      RiskAssessment.findOne({ userId }).sort({ createdAt: -1 }).lean(),
    ]);

    if (!latestCredit && !latestRisk) return null;

    const formSnapshot = latestCredit?.formSnapshot || {};
    const answersSnapshot = latestRisk?.answersSnapshot || {};

    return {
      income: formSnapshot.monthlyIncome ?? null,
      monthlyExpenses: formSnapshot.avgMonthlySpending ?? null,
      monthlySavings: formSnapshot.monthlySavings ?? null,
      existingLoans: formSnapshot.existingLoans ?? null,
      creditScore: latestCredit?.score ?? null,
      creditCategory: latestCredit?.category ?? null,
      riskTolerance: latestRisk?.riskLevel ?? null,
      riskConfidence: latestRisk?.confidence ?? null,
      investmentGoal: answersSnapshot.goal ?? null,
      investmentHorizon: answersSnapshot.horizon ?? null,
      monthlyInvestmentCapacity: answersSnapshot.monthlyAmount ?? null,
      recommendedAllocation: latestRisk?.recommendedAllocation ?? null,
      assessedAt: latestCredit?.createdAt ?? latestRisk?.createdAt ?? null,
    };
  } catch (err) {
    // Personalization is a bonus, not a hard requirement — never let a DB
    // hiccup break the core Investment Analyzer experience.
    console.error("getUserFinancialProfile failed (continuing without it):", err.message);
    return null;
  }
}
