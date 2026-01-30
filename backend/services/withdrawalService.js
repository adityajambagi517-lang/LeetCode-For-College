const Withdrawal = require("../models/Withdrawal");
const User = require("../models/User");

/**
 * Request a withdrawal
 */
async function requestWithdrawal(userId, amount, upiId) {
    // Validate user and balance
    const user = await User.findById(userId);
    if (!user) {
        throw new Error("User not found");
    }

    // Check minimum withdrawal amount
    if (amount < 100) {
        throw new Error("Minimum withdrawal amount is ₹100");
    }

    // Check if user has sufficient balance
    if (user.walletBalance < amount) {
        throw new Error(`Insufficient balance. Available: ₹${user.walletBalance}`);
    }

    // Validate UPI ID format (basic validation)
    if (!isValidUpiId(upiId)) {
        throw new Error("Invalid UPI ID format");
    }

    // Check for pending withdrawals
    const pendingWithdrawal = await Withdrawal.findOne({
        user: userId,
        status: { $in: ["pending", "processing"] }
    });

    if (pendingWithdrawal) {
        throw new Error("You already have a pending withdrawal request");
    }

    // Create withdrawal request
    const withdrawal = new Withdrawal({
        user: userId,
        amount,
        upiId,
        status: "pending",
        walletBalanceAtRequest: user.walletBalance,
        withdrawalFee: 0, // No fee for now
        finalAmount: amount
    });

    await withdrawal.save();

    // Deduct from user's wallet (lock the amount)
    user.walletBalance -= amount;
    await user.save();

    return withdrawal;
}

/**
 * Process withdrawal (admin/automated)
 */
async function processWithdrawal(withdrawalId, razorpayPayoutId, transactionId) {
    const withdrawal = await Withdrawal.findById(withdrawalId);

    if (!withdrawal) {
        throw new Error("Withdrawal request not found");
    }

    if (withdrawal.status !== "pending") {
        throw new Error("Withdrawal is already processed or cancelled");
    }

    // Update withdrawal with payment details
    withdrawal.status = "processing";
    withdrawal.razorpayPayoutId = razorpayPayoutId;
    withdrawal.transactionId = transactionId;

    await withdrawal.save();

    // In real implementation, integrate with Razorpay Payouts API here

    return withdrawal;
}

/**
 * Complete withdrawal
 */
async function completeWithdrawal(withdrawalId) {
    const withdrawal = await Withdrawal.findById(withdrawalId);

    if (!withdrawal) {
        throw new Error("Withdrawal request not found");
    }

    withdrawal.status = "completed";
    withdrawal.processedAt = new Date();

    await withdrawal.save();

    return withdrawal;
}

/**
 * Fail withdrawal and refund
 */
async function failWithdrawal(withdrawalId, failureReason) {
    const withdrawal = await Withdrawal.findById(withdrawalId);

    if (!withdrawal) {
        throw new Error("Withdrawal request not found");
    }

    withdrawal.status = "failed";
    withdrawal.failureReason = failureReason;
    withdrawal.processedAt = new Date();

    await withdrawal.save();

    // Refund to user's wallet
    const user = await User.findById(withdrawal.user);
    if (user) {
        user.walletBalance += withdrawal.amount;
        await user.save();
    }

    return withdrawal;
}

/**
 * Cancel withdrawal (user initiated)
 */
async function cancelWithdrawal(withdrawalId, userId) {
    const withdrawal = await Withdrawal.findById(withdrawalId);

    if (!withdrawal) {
        throw new Error("Withdrawal request not found");
    }

    if (withdrawal.user.toString() !== userId.toString()) {
        throw new Error("Unauthorized to cancel this withdrawal");
    }

    if (withdrawal.status !== "pending") {
        throw new Error("Only pending withdrawals can be cancelled");
    }

    withdrawal.status = "cancelled";
    withdrawal.cancelledAt = new Date();
    withdrawal.cancellationReason = "User cancelled";

    await withdrawal.save();

    // Refund to user's wallet
    const user = await User.findById(userId);
    if (user) {
        user.walletBalance += withdrawal.amount;
        await user.save();
    }

    return withdrawal;
}

/**
 * Get withdrawal history for user
 */
async function getWithdrawalHistory(userId, limit = 20) {
    const withdrawals = await Withdrawal.find({ user: userId })
        .sort({ createdAt: -1 })
        .limit(limit);

    return withdrawals;
}

/**
 * Validate UPI ID format
 */
function isValidUpiId(upiId) {
    // Basic UPI ID validation: something@bank
    const upiRegex = /^[\w.-]+@[\w.-]+$/;
    return upiRegex.test(upiId);
}

/**
 * Get withdrawal limits and info
 */
function getWithdrawalLimits() {
    return {
        minimumAmount: 100,
        maximumAmount: 50000,
        withdrawalFee: 0,
        processingTime: "1-3 business days"
    };
}

module.exports = {
    requestWithdrawal,
    processWithdrawal,
    completeWithdrawal,
    failWithdrawal,
    cancelWithdrawal,
    getWithdrawalHistory,
    getWithdrawalLimits,
    isValidUpiId
};
