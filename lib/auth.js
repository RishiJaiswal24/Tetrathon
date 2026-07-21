import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

/**
 * Auth.js configuration.
 *
 * - GitHub is the only provider for now. Adding Google later is just adding
 *   another entry to `providers` — the rest of this file (callbacks, User
 *   upsert logic) is provider-agnostic.
 * - Session strategy is JWT (no database session storage needed), so the
 *   app keeps working even if MongoDB is temporarily unreachable — only the
 *   "create/update user record" step is best-effort and non-blocking for
 *   sign-in.
 * - Guest mode is handled entirely on the client (see useAssessmentStore /
 *   localStorage) and never touches this file or the database.
 */
console.log("AUTH_GITHUB_ID:", process.env.GITHUB_ID);
console.log("AUTH_GITHUB_SECRET exists:", process.env.GITHUB_SECRET);
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    GitHub({
      clientId: process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_SECRET,
    }),
  ],
  session: { strategy: "jwt" },
  trustHost: true,
  callbacks: {
    async signIn({ user, profile }) {
      // Never block login on a database hiccup — auth should keep working
      // even if Mongo is briefly unavailable or not yet configured.
      try {
        await connectDB();
        const now = new Date();
        const githubId = String(profile?.id ?? user?.id ?? "");
        if (!githubId) return true;

        const dbUser = await User.findOneAndUpdate(
          { githubId },
          {
            $set: {
              name: user?.name || "",
              username: profile?.login || "",
              email: user?.email || "",
              avatar: user?.image || "",
              lastLogin: now,
            },
            $setOnInsert: { githubId },
          },
          { upsert: true, new: true }
        );

        // Stash the Mongo _id on the user object so the jwt callback can
        // pick it up below.
        user.dbId = dbUser?._id?.toString();
      } catch (err) {
        console.error("Auth signIn: skipping DB upsert (non-fatal):", err.message);
      }
      return true;
    },
    async jwt({ token, user, profile }) {
      if (profile) {
        token.githubId = String(profile.id);
        token.username = profile.login;
      }
      if (user?.dbId) {
        token.dbId = user.dbId;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.dbId || null;
        session.user.githubId = token.githubId || null;
        session.user.username = token.username || null;
      }
      return session;
    },
  },
});
