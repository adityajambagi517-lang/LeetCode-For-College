const mongoose = require("mongoose");

const StreakSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    },
    currentStreak: {
        type: Number,
        default: 0,
        min: 0
    },
    longestStreak: {
        type: Number,
        default: 0,
        min: 0
    },
    lastActivityDate: {
        type: Date,
        default: null
    },
    // Track daily activities
    dailyActivities: [{
        date: {
            type: Date,
            required: true
        },
        totalMinutes: {
            type: Number,
            default: 0,
            min: 0
        },
        problemsSolved: {
            type: Number,
            default: 0,
            min: 0
        },
        qualified: {
            // Whether this day qualifies for streak (25+ minutes)
            type: Boolean,
            default: false
        }
    }],
    // Streak restoration purchases
    restorations: [{
        date: {
            type: Date,
            default: Date.now
        },
        streakLengthRestored: {
            type: Number,
            required: true
        },
        amountPaid: {
            type: Number,
            required: true
        },
        paymentTransactionId: String
    }],
    // Freeze/save feature (like Snapchat's streak freeze)
    freezesAvailable: {
        type: Number,
        default: 0,
        min: 0
    },
    freezesUsed: {
        type: Number,
        default: 0,
        min: 0
    },
    lastFreezeDate: {
        type: Date,
        default: null
    },
    // Total stats
    totalDaysActive: {
        type: Number,
        default: 0,
        min: 0
    },
    totalMinutesSolved: {
        type: Number,
        default: 0,
        min: 0
    },
    totalProblemsSolved: {
        type: Number,
        default: 0,
        min: 0
    }
}, {
    timestamps: true
});

// Method to check if streak is still valid
StreakSchema.methods.isStreakValid = function () {
    if (!this.lastActivityDate) return false;

    const now = new Date();
    const lastActivity = new Date(this.lastActivityDate);

    // Reset time to start of day for comparison
    now.setHours(0, 0, 0, 0);
    lastActivity.setHours(0, 0, 0, 0);

    const diffTime = Math.abs(now - lastActivity);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    // Streak breaks if more than 1 day gap
    return diffDays <= 1;
};

// Method to add daily activity
StreakSchema.methods.addActivity = function (minutesSolved, problemsSolved) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find or create today's activity
    let todayActivity = this.dailyActivities.find(activity => {
        const activityDate = new Date(activity.date);
        activityDate.setHours(0, 0, 0, 0);
        return activityDate.getTime() === today.getTime();
    });

    if (todayActivity) {
        todayActivity.totalMinutes += minutesSolved;
        todayActivity.problemsSolved += problemsSolved;
        todayActivity.qualified = todayActivity.totalMinutes >= 25;
    } else {
        todayActivity = {
            date: today,
            totalMinutes: minutesSolved,
            problemsSolved: problemsSolved,
            qualified: minutesSolved >= 25
        };
        this.dailyActivities.push(todayActivity);
    }

    // Update total stats
    this.totalMinutesSolved += minutesSolved;
    this.totalProblemsSolved += problemsSolved;

    // Update streak if qualified
    if (todayActivity.qualified) {
        if (this.isStreakValid()) {
            // Check if this is a new day
            const lastActivity = new Date(this.lastActivityDate);
            lastActivity.setHours(0, 0, 0, 0);

            if (today.getTime() !== lastActivity.getTime()) {
                this.currentStreak += 1;
                this.totalDaysActive += 1;
            }
        } else {
            // Streak was broken, start new
            this.currentStreak = 1;
            this.totalDaysActive += 1;
        }

        this.lastActivityDate = new Date();

        // Update longest streak
        if (this.currentStreak > this.longestStreak) {
            this.longestStreak = this.currentStreak;
        }
    }
};

module.exports = mongoose.model("Streak", StreakSchema);
