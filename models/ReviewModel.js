const mongoose = require("mongoose");

// reviewer and reviewee are two separate user links
const reviewSchema = new mongoose.Schema({
    match: { type: mongoose.Schema.Types.ObjectId, ref: "Match", required: true },
    reviewer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    reviewee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    stars: { type: Number, min: 1, max: 5, required: true },
    tags: { type: [String], default: [] },
    comment: { type: String, default: "", maxlength: 300 },
    reply: { type: String, default: null },
    status: { type: String, enum: ["hidden", "visible", "disputed", "removed"], default: "hidden" }
}, { timestamps: true });

// one review per side per match even if two requests race
reviewSchema.index({ match: 1, reviewer: 1 }, { unique: true });
// a person reviews in the last 30 days
reviewSchema.index({ reviewee: 1, createdAt: -1 });

module.exports = mongoose.model("Review", reviewSchema);
