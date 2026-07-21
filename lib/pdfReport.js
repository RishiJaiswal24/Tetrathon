import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const DISCLAIMER =
  "This application is for educational purposes only. It does not provide regulated financial advice. Investment recommendations are simulated using synthetic data.";

/**
 * Generates and triggers download of a PDF summary report containing
 * credit score, AI explanation, risk profile, allocation, and growth
 * projection (if available).
 */
export function generateReportPDF({ creditResult, riskResult, projection }) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 20;

  doc.setFontSize(20);
  doc.setTextColor(79, 70, 229);
  doc.text("Inivest — Financial Summary Report", 14, y);
  y += 8;

  doc.setFontSize(10);
  doc.setTextColor(120);
  doc.text(`Generated on ${new Date().toLocaleDateString()}`, 14, y);
  y += 12;

  // Credit Score Section
  doc.setFontSize(14);
  doc.setTextColor(20);
  doc.text("Credit Likelihood Score", 14, y);
  y += 8;

  if (creditResult) {
    autoTable(doc, {
      startY: y,
      theme: "grid",
      head: [["Metric", "Value"]],
      body: [
        ["Credit Score", `${creditResult.credit_score} / 100`],
        ["Category", creditResult.credit_category],
        ["Top Factors", creditResult.top_3_factors.join("; ")],
      ],
      margin: { left: 14, right: 14 },
      styles: { fontSize: 9 },
    });
    y = doc.lastAutoTable.finalY + 6;

    doc.setFontSize(10);
    doc.setTextColor(80);
    const summaryLines = doc.splitTextToSize(
      `AI Explanation: ${creditResult.summary}`,
      pageWidth - 28
    );
    doc.text(summaryLines, 14, y);
    y += summaryLines.length * 5 + 10;
  } else {
    doc.setFontSize(10);
    doc.setTextColor(150);
    doc.text("No credit assessment completed yet.", 14, y);
    y += 12;
  }

  // Risk Profile Section
  doc.setFontSize(14);
  doc.setTextColor(20);
  doc.text("Investment Risk Profile", 14, y);
  y += 8;

  if (riskResult) {
    autoTable(doc, {
      startY: y,
      theme: "grid",
      head: [["Metric", "Value"]],
      body: [
        ["Risk Level", riskResult.risk_level],
        ["Confidence", `${riskResult.confidence}%`],
        ["Expected Return", riskResult.expected_return],
        ["Reason", riskResult.reason],
      ],
      margin: { left: 14, right: 14 },
      styles: { fontSize: 9 },
    });
    y = doc.lastAutoTable.finalY + 6;

    autoTable(doc, {
      startY: y,
      theme: "striped",
      head: [["Category", "Allocation %"]],
      body: riskResult.recommended_allocation.map((a) => [
        a.category,
        `${a.percentage}%`,
      ]),
      margin: { left: 14, right: 14 },
      styles: { fontSize: 9 },
    });
    y = doc.lastAutoTable.finalY + 10;
  } else {
    doc.setFontSize(10);
    doc.setTextColor(150);
    doc.text("No risk profile completed yet.", 14, y);
    y += 12;
  }

  // Growth Projection Section
  if (projection) {
    if (y > 240) {
      doc.addPage();
      y = 20;
    }
    doc.setFontSize(14);
    doc.setTextColor(20);
    doc.text("Growth Projection", 14, y);
    y += 8;

    autoTable(doc, {
      startY: y,
      theme: "grid",
      head: [["Year", "Conservative", "Expected", "Optimistic"]],
      body: projection.projections.expected.map((point, i) => [
        `Year ${point.year}`,
        `₹${projection.projections.conservative[i]?.value.toLocaleString("en-IN")}`,
        `₹${projection.projections.expected[i]?.value.toLocaleString("en-IN")}`,
        `₹${projection.projections.optimistic[i]?.value.toLocaleString("en-IN")}`,
      ]),
      margin: { left: 14, right: 14 },
      styles: { fontSize: 9 },
    });
    y = doc.lastAutoTable.finalY + 10;
  }

  // Disclaimer
  if (y > 260) {
    doc.addPage();
    y = 20;
  }
  doc.setFillColor(254, 243, 199);
  doc.roundedRect(14, y, pageWidth - 28, 20, 3, 3, "F");
  doc.setFontSize(8);
  doc.setTextColor(120, 90, 10);
  const disclaimerLines = doc.splitTextToSize(DISCLAIMER, pageWidth - 36);
  doc.text(disclaimerLines, 20, y + 8);

  doc.save(`Inivest-report-${Date.now()}.pdf`);
}
