export async function submitCreditAssessment(formData) {
  const res = await fetch("/api/credit-score", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(formData),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Failed to get credit assessment.");
  }
  return data;
}
