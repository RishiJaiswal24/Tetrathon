"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Gauge, LineChart, Users, FileText, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAssessmentStore } from "@/hooks/useAssessmentStore";
import { scoreToCategory, riskToColor } from "@/lib/utils";

export default function DashboardPage() {
  const { creditResult, riskResult } = useAssessmentStore();

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h2 className="text-2xl font-bold">Welcome back 👋</h2>
        <p className="mt-1 text-muted-foreground">
          Here&apos;s a snapshot of your financial profile. All data shown is synthetic.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Gauge className="h-5 w-5 text-primary" /> Credit Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            {creditResult ? (
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-4xl font-bold">{creditResult.credit_score}</div>
                  <div
                    className="mt-1 text-sm font-medium"
                    style={{ color: scoreToCategory(creditResult.credit_score).color }}
                  >
                    {creditResult.credit_category}
                  </div>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/dashboard/credit-assessment">
                    View Details <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            ) : (
              <EmptyState
                text="No credit assessment yet"
                href="/dashboard/credit-assessment"
                cta="Run Assessment"
              />
            )}
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <LineChart className="h-5 w-5 text-primary" /> Risk Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            {riskResult ? (
              <div className="flex items-center justify-between">
                <div>
                  <div
                    className="text-2xl font-bold"
                    style={{ color: riskToColor(riskResult.risk_level) }}
                  >
                    {riskResult.risk_level} Risk
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    Expected return: {riskResult.expected_return}
                  </div>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/dashboard/investment-advisor">
                    View Details <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            ) : (
              <EmptyState
                text="No risk profile yet"
                href="/dashboard/investment-advisor"
                cta="Start Chat"
              />
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <QuickLink
          href="/dashboard/credit-assessment"
          icon={Gauge}
          title="Credit Assessment"
          desc="Get your AI-powered credit likelihood score."
        />
        <QuickLink
          href="/dashboard/investment-advisor"
          icon={LineChart}
          title="Investment Advisor"
          desc="Discover your risk profile and investment plan."
        />
        <QuickLink
          href="/dashboard/sample-users"
          icon={Users}
          title="Sample Users"
          desc="Browse 10 synthetic demo profiles."
        />
      </div>

      <Card>
        <CardContent className="flex flex-col items-center justify-between gap-4 py-6 sm:flex-row">
          <div className="flex items-center gap-3">
            <FileText className="h-8 w-8 text-primary" />
            <div>
              <div className="font-semibold">Export your report</div>
              <div className="text-sm text-muted-foreground">
                Download a PDF summary of your credit score and investment plan.
              </div>
            </div>
          </div>
          <Button asChild>
            <Link href="/dashboard/reports">Go to Reports</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function EmptyState({ text, href, cta }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-muted-foreground">{text}</span>
      <Button size="sm" asChild>
        <Link href={href}>{cta}</Link>
      </Button>
    </div>
  );
}

function QuickLink({ href, icon: Icon, title, desc }) {
  return (
    <Link href={href}>
      <Card className="h-full transition-transform hover:-translate-y-1 hover:shadow-lg">
        <CardContent className="pt-6">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="h-5 w-5" />
          </div>
          <div className="font-semibold">{title}</div>
          <div className="mt-1 text-sm text-muted-foreground">{desc}</div>
        </CardContent>
      </Card>
    </Link>
  );
}
