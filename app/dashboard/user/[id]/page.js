import { notFound } from "next/navigation";
import { getUserById, sampleUsers } from "@/data/sampleUsers";
import { UserDashboard } from "@/components/users/UserDashboard";

export default async function UserDetailPage({ params }) {
  const { id } = await params;

  const user = await getUserById(id);

  if (!user) notFound();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <UserDashboard user={user} />
    </div>
  );
}