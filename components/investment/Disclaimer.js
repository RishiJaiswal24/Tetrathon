import { Info } from "lucide-react";

export function Disclaimer() {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-xs text-foreground/80">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
      <p>
        This application is for educational purposes only. It does not
        provide regulated financial advice. Investment recommendations are
        simulated using synthetic data.
      </p>
    </div>
  );
}
