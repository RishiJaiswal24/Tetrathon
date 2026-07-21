export async function submitRiskProfile(answers) {
  const res = await fetch("/api/risk-profile", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(answers),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Failed to get risk profile.");
  }
  return data;
}

export async function getGrowthProjection({ monthlyInvestment, years, riskLevel }) {
  const res = await fetch("/api/investment", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ monthlyInvestment, years, riskLevel }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Failed to get growth projection.");
  }
  return data;
}
