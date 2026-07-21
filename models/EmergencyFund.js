import mongoose from "mongoose";

/**
 * Schema scaffolding for the future Emergency Fund Calculator feature. Not
 * yet wired to any API route or UI — created now so the database layer is
 * ready.
 */
const EmergencyFundSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    currentFund: { type: Number, default: 0 },
    monthlyExpenses: { type: Number, required: true },
  },
  { timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" } }
);

export default mongoose.models.EmergencyFund ||
  mongoose.model("EmergencyFund", EmergencyFundSchema);
