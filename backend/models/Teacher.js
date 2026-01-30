const mongoose = require("mongoose");

const TeacherSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
        trim: true
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"]
    },
    password: {
        type: String,
        required: [true, "Password is required"],
        minlength: [6, "Password must be at least 6 characters"]
    },
    college: {
        type: String,
        required: true,
        trim: true
    },
    department: {
        type: String,
        trim: true
    },
    employeeId: {
        type: String,
        trim: true
    },
    semesters: [{
        semester: {
            type: String,
            required: true
        },
        section: {
            type: String,
            required: true
        },
        subject: {
            type: String,
            required: true
        },
        courseCode: String
    }],
    classesTaught: [{
        className: String,
        section: String,
        subject: String
    }],
    assignedStudents: [{
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },
        semester: String,
        section: String,
        assignedDate: {
            type: Date,
            default: Date.now
        }
    }],
    verified: {
        type: Boolean,
        default: false
    },
    verificationToken: String
}, {
    timestamps: true
});

module.exports = mongoose.model("Teacher", TeacherSchema);
