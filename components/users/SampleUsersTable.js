"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { sampleUsers } from "@/data/sampleUsers";
import { formatCurrency, riskToColor, scoreToCategory } from "@/lib/utils";

export function SampleUsersTable() {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Age</th>
                <th className="px-5 py-3">Income</th>
                <th className="px-5 py-3">Credit Score</th>
                <th className="px-5 py-3">Risk</th>
                <th className="px-5 py-3">Top Factor</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {sampleUsers.map((user, i) => {
                const category = scoreToCategory(user.creditScore);
                return (
                  <motion.tr
                    key={user.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.04 }}
                    className="border-b border-border/60 transition-colors last:border-0 hover:bg-secondary/30"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                          style={{ backgroundColor: user.avatarColor }}
                        >
                          {user.name.split(" ").map((n) => n[0]).join("")}
                        </span>
                        <div>
                          <div className="font-medium">{user.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {user.occupation}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">{user.age}</td>
                    <td className="px-5 py-3">{formatCurrency(user.monthlyIncome)}</td>
                    <td className="px-5 py-3">
                      <span className="font-semibold" style={{ color: category.color }}>
                        {user.creditScore}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className="rounded-full px-2.5 py-1 text-xs font-medium"
                        style={{
                          backgroundColor: `${riskToColor(user.risk)}22`,
                          color: riskToColor(user.risk),
                        }}
                      >
                        {user.risk}
                      </span>
                    </td>
                    <td className="max-w-[220px] truncate px-5 py-3 text-muted-foreground">
                      {user.topFactor}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/dashboard/user/${user.id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                      >
                        View <ArrowRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
