"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import { Github, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function GuestBadge() {
  const { data: session, status } = useSession();

  if (status === "loading") return null;

  if (status === "authenticated") {
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 rounded-full border border-border bg-secondary/40 px-3 py-1.5 text-xs font-medium">
          {session.user?.image ? (
            <img
              src={session.user.image}
              alt={session.user.name || "User"}
              className="h-5 w-5 rounded-full"
            />
          ) : (
            <Github className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">
            {session.user?.username || session.user?.name || "Signed in"}
          </span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          title="Sign out"
          onClick={() => signOut({ callbackUrl: "/" })}
        >
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 rounded-full border border-dashed border-border bg-secondary/30 px-3 py-1.5 text-xs text-muted-foreground">
      <span>Guest Mode — your progress will not be saved.</span>
      <button
        onClick={() => signIn("github")}
        className="font-medium text-primary hover:underline"
      >
        Sign in
      </button>
    </div>
  );
}
