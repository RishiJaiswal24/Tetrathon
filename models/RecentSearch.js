import mongoose from "mongoose";

const RecentSearchSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    symbol: { type: String, required: true },
    name: { type: String, default: "" },
  },
  { timestamps: { createdAt: "createdAt", updatedAt: false } }
);

// Most-recent-first lookups per user.
RecentSearchSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.models.RecentSearch ||
  mongoose.model("RecentSearch", RecentSearchSchema);
