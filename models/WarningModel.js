const mongoose = require("mongoose");

// expired is not stored and is an open warning past its date
const warningSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    admin: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    // the review used as evidence if there is one
    review: { type: mongoose.Schema.Types.ObjectId, ref: "Review", default: null },
    reason: { type: String, required: true },
    deadline: { type: Date, required: true },
    status: { type: String, enum: ["open", "fixed"], default: "open" }
}, { timestamps: true });

// the trust centre and suspend check read one user warnings
warningSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Warning", warningSchema);
