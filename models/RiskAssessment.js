import mongoose from "mongoose";

const AllocationEntrySchema = new mongoose.Schema(
  {
    category: { type: String, required: true },
    percentage: { type: Number, required: true },
  },
  { _id: false }
);

const RiskAssessmentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    riskLevel: { type: String, enum: ["Low", "Medium", "High"], required: true },
    confidence: { type: Number, default: 70 },
    reason: { type: String, default: "" },
    recommendedAllocation: { type: [AllocationEntrySchema], default: [] },
    expectedReturn: { type: String, default: "" },
    answersSnapshot: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: { createdAt: "createdAt", updatedAt: false } }
);

export default mongoose.models.RiskAssessment ||
  mongoose.model("RiskAssessment", RiskAssessmentSchema);
