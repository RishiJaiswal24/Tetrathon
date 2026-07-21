"use client";

import { GaugeMeter } from "@/components/credit/GaugeMeter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, riskToColor, scoreToCategory } from "@/lib/utils";
import { Briefcase, MapPin, ShieldAlert, Sparkles, Wallet, TrendingUp } from "lucide-react";

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between border-b border-border py-2 text-sm last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value ?? "—"}</span>
    </div>
  );
}

export function UserDashboard({ user }) {
  const category = scoreToCategory(user.creditScore);
  const riskColor = riskToColor(user.risk);

  return (
    <>
      <div className="flex items-center gap-4">
        <span
          className="flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-bold text-white"
          style={{ backgroundColor: user.avatarColor }}
        >
          {user.name.split(" ").map((n) => n[0]).join("")}
        </span>
        <div>
          <h2 className="text-2xl font-bold">{user.name}</h2>
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Briefcase className="h-3.5 w-3.5" /> {user.occupation}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" /> {user.cityTier}
            </span>
            <span>Age {user.age}</span>
            <span>{formatCurrency(user.monthlyIncome)}/mo</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card glass className="lg:col-span-2">
          <CardContent className="flex flex-col items-center gap-4 pt-8">
            <span
              className="rounded-full px-4 py-1 text-sm font-semibold"
              style={{ backgroundColor: `${category.color}22`, color: category.color }}
            >
              {user.creditCategory}
            </span>
            <GaugeMeter score={user.creditScore} />
          </CardContent>
        </Card>

        <div className="space-y-6 lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldAlert className="h-4 w-4" style={{ color: riskColor }} /> Risk Profile
              </CardTitle>
            </CardHeader>
            <CardContent>
              <span
                className="rounded-full px-4 py-1.5 text-sm font-semibold"
                style={{ backgroundColor: `${riskColor}22`, color: riskColor }}
              >
                {user.risk} Risk
              </span>
            </CardContent>
          </Card>

          <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-4 w-4 text-primary" /> Top Factor
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{user.topFactor}</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {(user.monthlyExpenses != null || user.investmentExperience) && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Wallet className="h-4 w-4 text-primary" /> Financial Profile
              </CardTitle>
            </CardHeader>
            <CardContent>
              <InfoRow label="Monthly Expenses" value={formatCurrency(user.monthlyExpenses)} />
              <InfoRow label="Monthly Savings" value={formatCurrency(user.monthlySavings)} />
              <InfoRow label="Savings Rate" value={`${user.savingsRate}%`} />
              <InfoRow label="Emergency Fund" value={formatCurrency(user.emergencyFund)} />
              <InfoRow label="Bank Balance" value={formatCurrency(user.bankBalance)} />
              <InfoRow label="Existing Loans" value={user.existingLoans} />
              <InfoRow label="Loan Type" value={user.loanType} />
              <InfoRow label="EMI Amount" value={formatCurrency(user.emiAmount)} />
              <InfoRow label="Debt-to-Income Ratio" value={`${user.debtToIncomeRatio}%`} />
              <InfoRow label="Mobile Recharge Frequency" value={user.rechargeFrequency} />
              <InfoRow label="Utility Bill Payment Consistency" value={user.billPaymentConsistency} />
              <InfoRow label="UPI Transaction Frequency" value={user.upiTransactionFrequency} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-4 w-4 text-primary" /> Investment Profile
              </CardTitle>
            </CardHeader>
            <CardContent>
              <InfoRow label="Investment Experience" value={user.investmentExperience} />
              <InfoRow label="Existing Investments" value={user.existingInvestments} />
              <InfoRow label="Monthly Investment Amount" value={formatCurrency(user.monthlyInvestmentAmount)} />
              <InfoRow label="Financial Goal" value={user.financialGoal} />
              <InfoRow label="Investment Horizon" value={user.investmentHorizon} />
              <InfoRow label="Risk Appetite" value={user.riskAppetite} />
              <InfoRow label="Risk Bucket" value={user.risk} />
              {user.improvementRecommendation && (
                <div className="mt-3 rounded-lg border border-border bg-secondary/30 p-3 text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">Improvement Recommendation: </span>
                  {user.improvementRecommendation}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
