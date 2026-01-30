const mongoose = require("mongoose");

const PaymentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    paymentType: {
        type: String,
        enum: ["registration_fee", "reward_withdrawal"],
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    currency: {
        type: String,
        default: "INR"
    },
    paymentGateway: {
        type: String,
        enum: ["razorpay", "stripe", "paypal", "manual"],
        default: "razorpay"
    },
    transactionId: {
        type: String,
        unique: true,
        sparse: true
    },
    orderId: String,
    status: {
        type: String,
        enum: ["pending", "completed", "failed", "refunded"],
        default: "pending"
    },
    paymentMethod: String,
    gatewayResponse: mongoose.Schema.Types.Mixed
}, {
    timestamps: true
});

module.exports = mongoose.model("Payment", PaymentSchema);
