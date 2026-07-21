import { SampleUsersTable } from "@/components/users/SampleUsersTable";

export default function SampleUsersPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Sample Users</h2>
        <p className="mt-1 text-muted-foreground">
          10 synthetic demo profiles. Click any user to view their full dashboard.
        </p>
      </div>
      <SampleUsersTable />
    </div>
  );
}
