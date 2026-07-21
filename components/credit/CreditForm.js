"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const DEFAULT_FORM = {
  age: "28",
  occupation: "Software Engineer",
  monthlyIncome: "60000",
  cityTier: "Tier 1",
  rechargeFrequency: "4",
  avgRechargeAmount: "399",
  upiTransactions: "45",
  billsOnTime: "Yes, always",
  electricityBill: "1800",
  waterBill: "400",
  gasBill: "900",
  ecommerceOrders: "6",
  avgMonthlySpending: "12000",
  monthlySavings: "8000",
  existingLoans: "None",
};

const SECTIONS = [
  {
    title: "Personal",
    fields: [
      { name: "age", label: "Age", type: "number" },
      { name: "occupation", label: "Occupation", type: "text" },
      { name: "monthlyIncome", label: "Monthly Income (₹)", type: "number" },
      {
        name: "cityTier",
        label: "City Tier",
        type: "select",
        options: ["Tier 1", "Tier 2", "Tier 3"],
      },
    ],
  },
  {
    title: "Digital Behaviour",
    fields: [
      { name: "rechargeFrequency", label: "Monthly Mobile Recharge Frequency", type: "number" },
      { name: "avgRechargeAmount", label: "Average Recharge Amount (₹)", type: "number" },
      { name: "upiTransactions", label: "UPI Transactions Per Month", type: "number" },
      {
        name: "billsOnTime",
        label: "Utility Bills Paid On Time",
        type: "select",
        options: ["Yes, always", "Mostly", "Sometimes late", "Often late"],
      },
      { name: "electricityBill", label: "Electricity Bill (₹/mo)", type: "number" },
      { name: "waterBill", label: "Water Bill (₹/mo)", type: "number" },
      { name: "gasBill", label: "Gas Bill (₹/mo)", type: "number" },
    ],
  },
  {
    title: "Shopping",
    fields: [
      { name: "ecommerceOrders", label: "Monthly E-commerce Orders", type: "number" },
      { name: "avgMonthlySpending", label: "Average Monthly Spending (₹)", type: "number" },
    ],
  },
  {
    title: "Savings",
    fields: [
      { name: "monthlySavings", label: "Monthly Savings (₹)", type: "number" },
      {
        name: "existingLoans",
        label: "Existing Loans",
        type: "select",
        options: ["None", "One active loan", "Two or more active loans"],
      },
    ],
  },
];

export function CreditForm({ onResult }) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { submitCreditAssessment } = await import("@/services/creditService");
      const result = await submitCreditAssessment(form);
      onResult(result, form);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {SECTIONS.map((section, idx) => (
        <motion.div
          key={section.title}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: idx * 0.05 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{section.title}</CardTitle>
              <CardDescription>Synthetic data — enter any values.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {section.fields.map((field) => (
                <div key={field.name} className="space-y-1.5">
                  <Label htmlFor={field.name}>{field.label}</Label>
                  {field.type === "select" ? (
                    <Select
                      value={form[field.name]}
                      onValueChange={(v) => setField(field.name, v)}
                    >
                      <SelectTrigger id={field.name}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {field.options.map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      id={field.name}
                      type={field.type}
                      value={form[field.name]}
                      onChange={(e) => setField(field.name, e.target.value)}
                      required
                    />
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      ))}

      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <Button type="submit" size="lg" disabled={loading} className="w-full sm:w-auto">
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Analyzing your profile...
          </>
        ) : (
          <>
            Get My Credit Score <ArrowRight className="h-4 w-4" />
          </>
        )}
      </Button>
    </form>
  );
}
