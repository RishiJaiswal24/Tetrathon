import mongoose from "mongoose";

const InvestmentRecommendationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    monthlyInvestment: { type: Number, required: true },
    years: { type: Number, required: true },
    riskLevel: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
    rates: { type: mongoose.Schema.Types.Mixed, default: {} },
    projections: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: { createdAt: "createdAt", updatedAt: false } }
);

export default mongoose.models.InvestmentRecommendation ||
  mongoose.model("InvestmentRecommendation", InvestmentRecommendationSchema);
