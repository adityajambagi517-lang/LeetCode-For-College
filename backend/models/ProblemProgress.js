const mongoose = require('mongoose');

const ProblemProgressSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    problem: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Problem',
        required: true
    },
    elapsedTime: {
        type: Number, // in seconds
        default: 0
    },
    lastUpdated: {
        type: Date,
        default: Date.now
    },
    code: {
        type: String,
        default: ''
    },
    language: {
        type: String,
        default: 'Python'
    }
}, {
    timestamps: true
});

// Compound index to ensure one progress entry per student-problem pair
ProblemProgressSchema.index({ student: 1, problem: 1 }, { unique: true });

module.exports = mongoose.model('ProblemProgress', ProblemProgressSchema);
