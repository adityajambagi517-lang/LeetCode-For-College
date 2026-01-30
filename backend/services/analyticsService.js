const Submission = require("../models/Submission");
const User = require("../models/User");

const getDailyStatistics = async (studentIds, startDate, endDate) => {
    try {
        const stats = await Submission.aggregate([
            {
                $match: {
                    user: { $in: studentIds },
                    createdAt: { $gte: startDate, $lte: endDate },
                    status: "Accepted"
                }
            },
            {
                $group: {
                    _id: {
                        userId: "$user",
                        date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }
                    },
                    problemsSolved: { $addToSet: "$problem" },
                    totalSubmissions: { $sum: 1 }
                }
            },
            {
                $project: {
                    userId: "$_id.userId",
                    date: "$_id.date",
                    problemsSolved: { $size: "$problemsSolved" },
                    totalSubmissions: 1
                }
            },
            {
                $sort: { date: -1 }
            }
        ]);

        return stats;
    } catch (error) {
        console.error("Error getting daily statistics:", error);
        throw error;
    }
};

const getStudentProgress = async (studentId) => {
    try {
        const user = await User.findById(studentId)
            .select("name email walletBalance solvedProblems")
            .populate("solvedProblems.problemId", "title difficulty");

        if (!user) {
            throw new Error("Student not found");
        }

        const submissions = await Submission.find({ user: studentId })
            .populate("problem", "title difficulty")
            .sort({ createdAt: -1 })
            .limit(50);

        const stats = {
            totalSolved: user.solvedProblems.length,
            totalEarned: user.walletBalance,
            recentSubmissions: submissions,
            solvedByDifficulty: {
                easy: user.solvedProblems.filter(p => p.problemId?.difficulty === "Easy").length,
                medium: user.solvedProblems.filter(p => p.problemId?.difficulty === "Medium").length,
                hard: user.solvedProblems.filter(p => p.problemId?.difficulty === "Hard").length
            }
        };

        return { user, stats };
    } catch (error) {
        console.error("Error getting student progress:", error);
        throw error;
    }
};

const getClassLeaderboard = async (studentIds) => {
    try {
        const leaderboard = await User.find({ _id: { $in: studentIds } })
            .select("name email walletBalance solvedProblems")
            .sort({ walletBalance: -1 })
            .limit(50);

        return leaderboard.map((student, index) => ({
            rank: index + 1,
            name: student.name,
            email: student.email,
            problemsSolved: student.solvedProblems.length,
            totalEarned: student.walletBalance
        }));
    } catch (error) {
        console.error("Error getting class leaderboard:", error);
        throw error;
    }
};

const getWeeklyStatistics = async (studentIds) => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);

    return getDailyStatistics(studentIds, startDate, endDate);
};

const getMonthlyStatistics = async (studentIds) => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);

    return getDailyStatistics(studentIds, startDate, endDate);
};

module.exports = {
    getDailyStatistics,
    getStudentProgress,
    getClassLeaderboard,
    getWeeklyStatistics,
    getMonthlyStatistics
};
