"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, CheckCircle2, XCircle, LogIn } from "lucide-react";
import { cn } from "@/lib/utils";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function CompatibilityCard({ compatibility, hasUserProfile, isGuest }) {
  if (isGuest) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-primary" /> Educational Context
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Sign in with GitHub and complete a Credit Assessment / Investment Advisor
            questionnaire to see how this company's data relates to your own financial
            learning profile (income, savings, risk tolerance). This is educational
            context only — it does not indicate whether you should invest.
          </p>
          <Button variant="outline" onClick={() => signIn("github")}>
            <LogIn className="h-4 w-4" /> Sign in with GitHub
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!hasUserProfile) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-primary" /> Educational Context
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Complete a Credit Assessment and Investment Advisor questionnaire first so this
            section can reference your financial learning profile.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!compatibility) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-primary" /> Educational Context
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="text-center">
          <p className="text-4xl font-bold text-primary">{compatibility.compatibility_score}</p>
          <p className="text-xs text-muted-foreground">Learning Relevance Score (out of 100)</p>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center text-xs">
          <div className="rounded-lg border border-border p-3">
            <p className="text-muted-foreground">Financial Health Score</p>
            <p className="mt-1 text-base font-semibold">
              {compatibility.company_financial_health}/100
            </p>
          </div>
          <div className="rounded-lg border border-border p-3">
            <p className="text-muted-foreground">Risk Score</p>
            <p className="mt-1 text-base font-semibold">{compatibility.company_risk_score}/100</p>
          </div>
          <div className="rounded-lg border border-border p-3">
            <p className="text-muted-foreground">Your Risk Profile</p>
            <p className="mt-1 text-base font-semibold">{compatibility.user_risk_profile}</p>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-muted-foreground">
          {compatibility.explanation}
        </p>

        <div className="flex flex-wrap gap-4 text-xs">
          <span className={cn("flex items-center gap-1", compatibility.fits_risk_tolerance ? "text-emerald-500" : "text-muted-foreground")}>
            {compatibility.fits_risk_tolerance ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
            Relevant to Your Stated Risk Tolerance
          </span>
          <span className={cn("flex items-center gap-1", compatibility.fits_long_term_goal ? "text-emerald-500" : "text-muted-foreground")}>
            {compatibility.fits_long_term_goal ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
            Relevant to Your Stated Goal Discussion
          </span>
        </div>

        {compatibility.considerations?.length > 0 && (
          <ul className="space-y-1 text-xs text-muted-foreground">
            {compatibility.considerations.map((c, i) => (
              <li key={i}>• {c}</li>
            ))}
          </ul>
        )}

        <p className="border-t border-border pt-4 text-xs italic text-muted-foreground">
          {compatibility.disclaimer ||
            "This section explains how this company compares with your financial learning profile. It does not indicate whether you should invest."}
        </p>
      </CardContent>
    </Card>
  );
}
