import mongoose from "mongoose";

/**
 * Schema scaffolding for the future Goal Planner feature. Not yet wired to
 * any API route or UI — created now so the database layer is ready.
 */
const FinancialGoalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true },
    targetAmount: { type: Number, required: true },
    currentAmount: { type: Number, default: 0 },
    targetDate: { type: Date },
  },
  { timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" } }
);

export default mongoose.models.FinancialGoal ||
  mongoose.model("FinancialGoal", FinancialGoalSchema);
