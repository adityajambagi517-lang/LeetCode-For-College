const mongoose = require("mongoose");

const HelpRequestSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    studentName: {
        type: String,
        required: true
    },
    studentEmail: {
        type: String,
        required: true
    },
    problem: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Problem",
        required: true
    },
    problemTitle: {
        type: String,
        required: true
    },
    semester: String,
    section: String,
    question: {
        type: String,
        required: true
    },
    code: {
        type: String
    },
    language: String,
    status: {
        type: String,
        enum: ["pending", "answered", "resolved"],
        default: "pending"
    },
    teacherResponse: {
        type: String
    },
    respondedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Teacher"
    },
    respondedAt: Date,
    priority: {
        type: String,
        enum: ["low", "medium", "high"],
        default: "medium"
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("HelpRequest", HelpRequestSchema);
