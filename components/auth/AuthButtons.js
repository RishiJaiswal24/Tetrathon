"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import { Github, User } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Landing-page auth entry point. GitHub users go through OAuth and land on
 * the dashboard; guests skip auth entirely and go straight to the dashboard
 * with a client-only (localStorage) session — nothing is written to the
 * database for guests.
 */
export function AuthButtons() {
  const { status } = useSession();
  const router = useRouter();
  const [guestLoading, setGuestLoading] = useState(false);

  if (status === "authenticated") return null;

  const continueAsGuest = () => {
    setGuestLoading(true);
    try {
      window.localStorage.setItem("fintech_prototype_auth_mode", "guest");
    } catch {
      // ignore storage errors, guest mode still works without persistence
    }
    router.push("/dashboard/credit-assessment");
  };

  return (
    <div className="mt-2 flex flex-col gap-3 sm:flex-row">
      <Button size="lg" variant="outline" onClick={() => signIn("github")}>
        <Github className="h-4 w-4" /> Continue with GitHub
      </Button>
      <Button size="lg" variant="ghost" onClick={continueAsGuest} disabled={guestLoading}>
        <User className="h-4 w-4" /> Continue as Guest
      </Button>
    </div>
  );
}
