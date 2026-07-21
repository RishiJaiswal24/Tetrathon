import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-24 text-center">
      <h2 className="text-2xl font-bold">User not found</h2>
      <p className="mt-2 text-muted-foreground">
        This synthetic user doesn&apos;t exist. Try browsing the sample users list.
      </p>
      <Button asChild className="mt-6">
        <Link href="/dashboard/sample-users">Back to Sample Users</Link>
      </Button>
    </div>
  );
}
