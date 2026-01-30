const mongoose = require("mongoose");

const WithdrawalSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 100 // Minimum withdrawal amount ₹100
    },
    upiId: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        enum: ["pending", "processing", "completed", "failed", "cancelled"],
        default: "pending"
    },
    // Payment gateway details
    paymentGateway: {
        type: String,
        default: "razorpay"
    },
    transactionId: {
        type: String,
        sparse: true,
        unique: true
    },
    razorpayPayoutId: String,
    // Processing details
    processedAt: Date,
    failureReason: String,
    adminNotes: String,
    // Fee and final amount
    withdrawalFee: {
        type: Number,
        default: 0
    },
    finalAmount: {
        type: Number,
        required: true
    },
    // User's wallet balance at time of request
    walletBalanceAtRequest: Number,
    // Cancellation
    cancelledAt: Date,
    cancellationReason: String
}, {
    timestamps: true
});

// Pre-save middleware to calculate final amount
WithdrawalSchema.pre("save", function (next) {
    if (this.isNew) {
        // Currently no fees, but can be modified
        this.finalAmount = this.amount - this.withdrawalFee;
    }
    next();
});

module.exports = mongoose.model("Withdrawal", WithdrawalSchema);
