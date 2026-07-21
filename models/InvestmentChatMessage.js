import mongoose from "mongoose";

const InvestmentChatMessageSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    symbol: { type: String, required: true, index: true },
    userMessage: { type: String, required: true },
    aiReply: { type: String, required: true },
  },
  { timestamps: { createdAt: "createdAt", updatedAt: false } }
);

InvestmentChatMessageSchema.index({ userId: 1, symbol: 1, createdAt: 1 });

export default mongoose.models.InvestmentChatMessage ||
  mongoose.model("InvestmentChatMessage", InvestmentChatMessageSchema);
