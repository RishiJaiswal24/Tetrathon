import mongoose from "mongoose";

const ChatHistorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    userMessage: { type: String, required: true },
    aiReply: { type: String, required: true },
    context: { type: mongoose.Schema.Types.Mixed, default: undefined },
  },
  { timestamps: { createdAt: "createdAt", updatedAt: false } }
);

export default mongoose.models.ChatHistory ||
  mongoose.model("ChatHistory", ChatHistorySchema);
