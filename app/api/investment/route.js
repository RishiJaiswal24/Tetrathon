import { NextResponse } from "next/server";
import { calculateSIPGrowth } from "@/lib/utils";

/**
 * Growth projection is deterministic financial math (monthly-compounding SIP),
 * not an AI call — this keeps projections consistent and fast.
 * Three scenarios (conservative / expected / optimistic) are generated using
 * different assumed annual return rates depending on risk level.
 */
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { monthlyInvestment, years, riskLevel = "Medium" } = body;

  const amount = Number(monthlyInvestment);
  const period = Number(years);

  if (!Number.isFinite(amount) || amount < 500 || amount > 10000) {
    return NextResponse.json(
      { error: "monthlyInvestment must be between 500 and 10000." },
      { status: 400 }
    );
  }
  if (!Number.isFinite(period) || period < 1 || period > 5) {
    return NextResponse.json(
      { error: "years must be between 1 and 5." },
      { status: 400 }
    );
  }

  const rates = getRatesForRisk(riskLevel);

  const conservative = calculateSIPGrowth(amount, period, rates.conservative);
  const expected = calculateSIPGrowth(amount, period, rates.expected);
  const optimistic = calculateSIPGrowth(amount, period, rates.optimistic);

  return NextResponse.json({
    monthlyInvestment: amount,
    years: period,
    rates,
    projections: { conservative, expected, optimistic },
  });
}

function getRatesForRisk(riskLevel) {
  switch (riskLevel) {
    case "Low":
      return { conservative: 4, expected: 6, optimistic: 8 };
    case "High":
      return { conservative: 8, expected: 13, optimistic: 18 };
    default:
      return { conservative: 6, expected: 9.5, optimistic: 13 };
  }
}
