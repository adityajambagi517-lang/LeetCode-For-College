const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/auth");
const streakService = require("../services/streakService");
const Payment = require("../models/Payment");

// GET current user's streak
router.get("/current", authMiddleware, async (req, res) => {
    try {
        const status = await streakService.checkStreakStatus(req.userId);
        res.json(status);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

// GET streak statistics
router.get("/stats", authMiddleware, async (req, res) => {
    try {
        const streak = await streakService.getOrCreateStreak(req.user.id);
        res.json({
            currentStreak: streak.currentStreak,
            longestStreak: streak.longestStreak,
            totalDaysActive: streak.totalDaysActive,
            totalMinutesSolved: streak.totalMinutesSolved,
            totalProblemsSolved: streak.totalProblemsSolved,
            restorations: streak.restorations,
            freezesAvailable: streak.freezesAvailable,
            freezesUsed: streak.freezesUsed
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

// POST restore streak (requires payment)
router.post("/restore", authMiddleware, async (req, res) => {
    try {
        const { paymentTransactionId, amountPaid } = req.body;

        if (!paymentTransactionId || !amountPaid) {
            return res.status(400).json({ message: "Payment details required" });
        }

        // Verify payment exists
        const payment = await Payment.findOne({ transactionId: paymentTransactionId });

        if (!payment || payment.user.toString() !== req.userId) {
            return res.status(400).json({ message: "Invalid payment" });
        }

        const streak = await streakService.restoreStreak(
            req.userId,
            paymentTransactionId,
            amountPaid
        );

        res.json({
            message: "Streak restored successfully",
            currentStreak: streak.currentStreak,
            longestStreak: streak.longestStreak
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

// GET restoration cost
router.get("/restoration-cost", authMiddleware, async (req, res) => {
    try {
        const streak = await streakService.getOrCreateStreak(req.user.id);
        const cost = streakService.calculateRestorationCost(
            Math.max(streak.longestStreak, streak.currentStreak)
        );

        res.json({
            cost,
            streakLength: Math.max(streak.longestStreak, streak.currentStreak)
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

// GET streak leaderboard
router.get("/leaderboard", authMiddleware, async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const leaderboard = await streakService.getStreakLeaderboard(limit);

        res.json(leaderboard);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

module.exports = router;
