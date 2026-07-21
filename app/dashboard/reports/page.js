import { ReportExport } from "@/components/reports/ReportExport";

export default function ReportsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Reports</h2>
        <p className="mt-1 text-muted-foreground">
          Export a polished PDF summary of your financial assessment.
        </p>
      </div>
      <ReportExport />
    </div>
  );
}
