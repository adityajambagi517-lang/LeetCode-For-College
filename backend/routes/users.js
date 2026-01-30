const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');

// GET LEADERBOARD
router.get('/leaderboard', authMiddleware, async (req, res) => {
    try {
        const { filter } = req.query;
        const currentUser = await User.findById(req.userId);

        let query = {};

        // Apply filters based on user's semester/section
        if (filter === 'semester' && currentUser?.semester) {
            query.semester = currentUser.semester;
        } else if (filter === 'section' && currentUser?.semester && currentUser?.section) {
            query.semester = currentUser.semester;
            query.section = currentUser.section;
        }

        // Get users sorted by wallet balance (earnings)
        const leaderboard = await User.find(query)
            .select('name email semester section walletBalance solvedProblems')
            .sort({ walletBalance: -1, 'solvedProblems.length': -1 })
            .limit(100);

        res.json({ leaderboard });
    } catch (error) {
        console.error('Leaderboard error:', error);
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

module.exports = router;
