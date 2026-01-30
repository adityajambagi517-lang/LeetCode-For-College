const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/auth");
const withdrawalService = require("../services/withdrawalService");
const User = require("../models/User");

// POST request withdrawal
router.post("/request", authMiddleware, async (req, res) => {
    try {
        const { amount, upiId } = req.body;

        if (!amount || !upiId) {
            return res.status(400).json({ message: "Amount and UPI ID are required" });
        }

        const withdrawal = await withdrawalService.requestWithdrawal(
            req.user.id,
            parseFloat(amount),
            upiId
        );

        // Update user's UPI ID if not already set
        const user = await User.findById(req.user.id);
        if (!user.upiId) {
            user.upiId = upiId;
            await user.save();
        }

        res.status(201).json({
            message: "Withdrawal request submitted successfully",
            withdrawal
        });
    } catch (err) {
        console.error(err);
        res.status(400).json({ message: err.message });
    }
});

// GET withdrawal history
router.get("/history", authMiddleware, async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 20;
        const withdrawals = await withdrawalService.getWithdrawalHistory(
            req.user.id,
            limit
        );

        res.json(withdrawals);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

// PUT cancel withdrawal
router.put("/:id/cancel", authMiddleware, async (req, res) => {
    try {
        const withdrawal = await withdrawalService.cancelWithdrawal(
            req.params.id,
            req.user.id
        );

        res.json({
            message: "Withdrawal cancelled successfully",
            withdrawal
        });
    } catch (err) {
        console.error(err);
        res.status(400).json({ message: err.message });
    }
});

// GET withdrawal limits and info
router.get("/limits", authMiddleware, async (req, res) => {
    try {
        const limits = withdrawalService.getWithdrawalLimits();

        // Get user's current balance
        const user = await User.findById(req.user.id);

        res.json({
            ...limits,
            currentBalance: user.walletBalance
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

// Admin routes (process withdrawals)
router.put("/:id/process", authMiddleware, async (req, res) => {
    try {
        // TODO: Add admin authorization check
        const { razorpayPayoutId, transactionId } = req.body;

        const withdrawal = await withdrawalService.processWithdrawal(
            req.params.id,
            razorpayPayoutId,
            transactionId
        );

        res.json({
            message: "Withdrawal processing started",
            withdrawal
        });
    } catch (err) {
        console.error(err);
        res.status(400).json({ message: err.message });
    }
});

router.put("/:id/complete", authMiddleware, async (req, res) => {
    try {
        // TODO: Add admin authorization check
        const withdrawal = await withdrawalService.completeWithdrawal(req.params.id);

        res.json({
            message: "Withdrawal completed successfully",
            withdrawal
        });
    } catch (err) {
        console.error(err);
        res.status(400).json({ message: err.message });
    }
});

router.put("/:id/fail", authMiddleware, async (req, res) => {
    try {
        // TODO: Add admin authorization check
        const { reason } = req.body;

        const withdrawal = await withdrawalService.failWithdrawal(
            req.params.id,
            reason
        );

        res.json({
            message: "Withdrawal marked as failed and refunded",
            withdrawal
        });
    } catch (err) {
        console.error(err);
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;
