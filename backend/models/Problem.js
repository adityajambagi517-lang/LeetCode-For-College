const mongoose = require("mongoose");

const ProblemSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, "Title is required"],
        trim: true,
        unique: true
    },
    description: {
        type: String,
        required: [true, "Description is required"]
    },
    inputFormat: {
        type: String,
        default: ""
    },
    outputFormat: {
        type: String,
        default: ""
    },
    constraints: {
        type: String,
        default: ""
    },
    examples: {
        type: String,
        default: ""
    },
    difficulty: {
        type: String,
        required: [true, "Difficulty is required"],
        enum: ["Easy", "Medium", "Hard"]
    },
    language: {
        type: String,
        required: [true, "Language is required"]
    },
    points: {
        type: Number,
        default: 0,
        min: 0
    },
    topic: {
        type: String,
        default: "General"
    },
    category: {
        type: String,
        required: true,
        enum: ["DSA", "C", "C++", "Python", "Java", "JavaScript", "C#", "Ruby", "PHP", "TypeScript", "Go", "SQL", "HTML", "CSS"]
    },
    tags: [String],
    solution: {
        type: String,
        default: ""
    },
    hints: [String],
    testCases: [{
        input: String,
        output: String,
        isHidden: { type: Boolean, default: false }
    }],
    codeTemplates: {
        type: Map,
        of: String,
        default: () => new Map([
            ['Python', '# Write your code here\n\n'],
            ['JavaScript', '// Write your code here\n\n'],
            ['Java', '// Write your code here\n\n'],
            ['C', '// Write your code here\n\n'],
            ['C++', '// Write your code here\n\n']
        ])
    },
    reward: {
        type: Number,
        default: function () {
            return this.difficulty === 'Easy' ? 6 : this.difficulty === 'Medium' ? 8 : 12;
        }
    },
    // Time penalty thresholds (in minutes)
    timePenaltyConfig: {
        type: Map,
        of: Number,
        default: () => new Map()
    },
    solveCount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Problem", ProblemSchema);
