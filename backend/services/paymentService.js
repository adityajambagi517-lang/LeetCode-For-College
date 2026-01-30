const crypto = require("crypto");
const Payment = require("../models/Payment");

// Gmail user registration fee amount (in paise for Razorpay, INR)
const REGISTRATION_FEE = process.env.GMAIL_REGISTRATION_FEE || 99900; // ₹999

// Initialize Razorpay only if credentials are provided
let razorpay = null;
try {
    if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
        const Razorpay = require("razorpay");
        razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET
        });
        console.log("✅ Razorpay initialized");
    } else {
        console.log("⚠️  Razorpay not configured - using mock payment mode");
    }
} catch (error) {
    console.log("⚠️  Razorpay initialization failed - using mock payment mode");
}

const createPaymentOrder = async (userId, userEmail) => {
    try {
        // Mock mode for development
        if (!razorpay) {
            const mockOrderId = `mock_order_${Date.now()}`;

            const payment = new Payment({
                user: userId,
                paymentType: "registration_fee",
                amount: REGISTRATION_FEE / 100,
                currency: "INR",
                paymentGateway: "manual",
                orderId: mockOrderId,
                status: "pending"
            });

            await payment.save();

            return {
                orderId: mockOrderId,
                amount: REGISTRATION_FEE,
                currency: "INR",
                keyId: "mock_key",
                mockMode: true,
                message: "Mock payment mode - auto-approve for testing"
            };
        }

        // Real Razorpay integration
        const options = {
            amount: REGISTRATION_FEE,
            currency: "INR",
            receipt: `reg_${userId}_${Date.now()}`,
            notes: {
                userId: userId.toString(),
                paymentType: "registration_fee"
            }
        };

        const order = await razorpay.orders.create(options);

        const payment = new Payment({
            user: userId,
            paymentType: "registration_fee",
            amount: REGISTRATION_FEE / 100,
            currency: "INR",
            paymentGateway: "razorpay",
            orderId: order.id,
            status: "pending"
        });

        await payment.save();

        return {
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            keyId: process.env.RAZORPAY_KEY_ID
        };
    } catch (error) {
        console.error("Error creating payment order:", error);
        throw new Error("Failed to create payment order");
    }
};

const verifyPayment = async (orderId, paymentId, signature) => {
    try {
        const text = `${orderId}|${paymentId}`;
        const generatedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "rzp_test_secret")
            .update(text)
            .digest("hex");

        if (generatedSignature === signature) {
            // Update payment status
            const payment = await Payment.findOne({ orderId });
            if (payment) {
                payment.status = "completed";
                payment.transactionId = paymentId;
                payment.gatewayResponse = { paymentId, signature };
                await payment.save();
            }
            return true;
        }
        return false;
    } catch (error) {
        console.error("Error verifying payment:", error);
        return false;
    }
};

const processWithdrawal = async (userId, amount) => {
    try {
        // Create withdrawal record
        const withdrawal = new Payment({
            user: userId,
            paymentType: "reward_withdrawal",
            amount,
            currency: "INR",
            paymentGateway: "manual", // Can be automated later
            status: "pending"
        });

        await withdrawal.save();

        // In real implementation, integrate with payout API
        // For now, admin will process manually

        return withdrawal;
    } catch (error) {
        console.error("Error processing withdrawal:", error);
        throw new Error("Failed to process withdrawal");
    }
};

module.exports = {
    createPaymentOrder,
    verifyPayment,
    processWithdrawal,
    REGISTRATION_FEE
};
