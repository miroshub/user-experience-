const mongoose = require("mongoose");

// the moderator flag list
const flagSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    source: { type: String, enum: ["spam", "review"], required: true },
    reasons: { type: [String], default: [] },
    status: { type: String, enum: ["open", "dismissed"], default: "open" },
    dismissedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    dismissedAt: { type: Date, default: null }
}, { timestamps: true });

// the open flags newest first and whether a user already has an open one
flagSchema.index({ status: 1, createdAt: -1 });
flagSchema.index({ user: 1, source: 1, createdAt: -1 });

module.exports = mongoose.model("Flag", flagSchema);
