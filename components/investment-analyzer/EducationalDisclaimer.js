import { GraduationCap } from "lucide-react";

/**
 * Required wherever company analysis, comparisons, AI chat, or any
 * investment-related information is shown in the Investment Analyzer
 * module. Uses the same visual language as the existing Disclaimer
 * component (components/investment/Disclaimer.js) so it fits the current
 * design without introducing a new style.
 */
export function EducationalDisclaimer({ compact = false }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-xs text-foreground/80">
      <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
      <p>
        <span className="font-semibold">Educational Use Only:</span>{" "}
        {compact
          ? "This platform is for financial education only and does not provide regulated financial, investment, tax, or legal advice."
          : "This platform is intended solely for financial education using synthetic or publicly available information. It does not provide regulated financial, investment, tax, or legal advice. Always conduct your own research or consult a qualified financial advisor before making financial decisions."}
      </p>
    </div>
  );
}
