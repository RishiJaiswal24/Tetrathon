import mongoose from "mongoose";

const CreditScoreHistorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    score: { type: Number, required: true },
    category: { type: String, required: true },
    topFactors: { type: [String], default: [] },
    improvementPath: { type: [String], default: [] },
    summary: { type: String, default: "" },
    formSnapshot: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: { createdAt: "createdAt", updatedAt: false } }
);

export default mongoose.models.CreditScoreHistory ||
  mongoose.model("CreditScoreHistory", CreditScoreHistorySchema);
