import mongoose from "mongoose";

/**
 * Only GitHub-authenticated users are ever stored here. Guest sessions are
 * kept purely client-side (localStorage) and never reach this model.
 */
const UserSchema = new mongoose.Schema(
  {
    githubId: { type: String, required: true, unique: true, index: true },
    name: { type: String, default: "" },
    username: { type: String, default: "" },
    email: { type: String, default: "" },
    avatar: { type: String, default: "" },
    lastLogin: { type: Date, default: Date.now },
  },
  { timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" } }
);

export default mongoose.models.User || mongoose.model("User", UserSchema);
