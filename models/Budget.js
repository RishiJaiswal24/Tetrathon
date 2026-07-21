import mongoose from "mongoose";

/**
 * Schema scaffolding for the future Budget Analyzer feature. Not yet wired
 * to any API route or UI — created now so the database layer is ready.
 */
const BudgetSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    month: { type: String, required: true }, // e.g. "2026-07"
    categories: { type: mongoose.Schema.Types.Mixed, default: {} }, // { Food: 4000, Rent: 12000, ... }
  },
  { timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" } }
);

BudgetSchema.index({ userId: 1, month: 1 }, { unique: true });

export default mongoose.models.Budget || mongoose.model("Budget", BudgetSchema);
