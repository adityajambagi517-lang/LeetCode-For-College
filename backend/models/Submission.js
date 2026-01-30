const mongoose = require("mongoose");

const SubmissionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    userEmail: {
        type: String,
        required: [true, "User email is required"]
    },
    problem: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Problem",
        required: true
    },
    problemTitle: {
        type: String,
        required: [true, "Problem title is required"]
    },
    language: {
        type: String,
        required: [true, "Language is required"],
        enum: ["javascript", "python", "java", "cpp", "c"]
    },
    code: {
        type: String,
        required: true
    },
    status: {
        type: String,
        required: [true, "Status is required"],
        enum: ["Accepted", "Wrong Answer", "Time Limit Exceeded", "Runtime Error", "Compilation Error", "Pending"]
    },
    executionTime: {
        type: Number, // in milliseconds
        default: 0
    },
    timeTakenToSolve: {
        type: Number, // Total time from viewing problem to solving (in minutes)
        default: 0
    },
    problemStartTime: {
        type: Date,
        default: null
    },
    memoryUsed: {
        type: Number, // in KB
        default: 0
    },
    testCasesPassed: {
        type: Number,
        default: 0
    },
    totalTestCases: {
        type: Number,
        default: 0
    },
    rewardEarned: {
        type: Number,
        default: 0
    },
    baseReward: {
        type: Number,
        default: 0
    },
    penaltyApplied: {
        type: Number,
        default: 0
    },
    penaltyReason: String,
    submittedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Submission", SubmissionSchema);
