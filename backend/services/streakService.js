const Streak = require("../models/Streak");

/**
 * Get or create streak for a user
 */
async function getOrCreateStreak(userId) {
    let streak = await Streak.findOne({ user: userId });

    if (!streak) {
        streak = new Streak({
            user: userId,
            currentStreak: 0,
            longestStreak: 0,
            dailyActivities: [],
            totalDaysActive: 0,
            totalMinutesSolved: 0,
            totalProblemsSolved: 0
        });
        await streak.save();
    }

    return streak;
}

/**
 * Update streak after problem solving
 */
async function updateStreakAfterSolve(userId, minutesSolved) {
    const streak = await getOrCreateStreak(userId);

    // Check if streak is broken before updating
    const wasStreakValid = streak.isStreakValid();

    // Add activity
    streak.addActivity(minutesSolved, 1);

    await streak.save();

    return {
        streak,
        streakIncreased: streak.currentStreak > 0,
        wasBroken: !wasStreakValid && streak.currentStreak === 1
    };
}

/**
 * Check daily streak status
 */
async function checkStreakStatus(userId) {
    const streak = await getOrCreateStreak(userId);

    const isValid = streak.isStreakValid();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if user has met today's requirement
    const todayActivity = streak.dailyActivities.find(activity => {
        const activityDate = new Date(activity.date);
        activityDate.setHours(0, 0, 0, 0);
        return activityDate.getTime() === today.getTime();
    });

    const minutesToday = todayActivity ? todayActivity.totalMinutes : 0;
    const qualifiedToday = todayActivity ? todayActivity.qualified : false;

    return {
        currentStreak: streak.currentStreak,
        longestStreak: streak.longestStreak,
        isValid,
        minutesToday,
        minutesNeeded: Math.max(0, 25 - minutesToday),
        qualifiedToday,
        totalDaysActive: streak.totalDaysActive,
        totalMinutesSolved: streak.totalMinutesSolved,
        totalProblemsSolved: streak.totalProblemsSolved
    };
}

/**
 * Restore a broken streak (requires payment)
 */
async function restoreStreak(userId, paymentTransactionId, amountPaid) {
    const streak = await getOrCreateStreak(userId);

    // Restore to longest streak or previous streak
    const restoreLength = Math.max(streak.longestStreak, streak.currentStreak);

    streak.restorations.push({
        date: new Date(),
        streakLengthRestored: restoreLength,
        amountPaid,
        paymentTransactionId
    });

    streak.currentStreak = restoreLength;
    await streak.save();

    return streak;
}

/**
 * Calculate streak restoration cost
 * Cost = ₹10 per day of streak
 */
function calculateRestorationCost(streakLength) {
    return Math.max(10, streakLength * 10);
}

/**
 * Get streak leaderboard
 */
async function getStreakLeaderboard(limit = 10) {
    const leaderboard = await Streak.find()
        .sort({ currentStreak: -1, longestStreak: -1 })
        .limit(limit)
        .populate('user', 'name email');

    return leaderboard;
}

module.exports = {
    getOrCreateStreak,
    updateStreakAfterSolve,
    checkStreakStatus,
    restoreStreak,
    calculateRestorationCost,
    getStreakLeaderboard
};
