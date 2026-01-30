const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Name is required"],
    trim: true,
    minlength: [2, "Name must be at least 2 characters"]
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
    minlength: [6, "Password must be at least 6 characters"]
  },
  googleId: {
    type: String,
    sparse: true,
    unique: true
  },
  userType: {
    type: String,
    enum: ["college_free", "gmail_paid", "teacher", "admin"],
    required: true
  },
  studentId: {
    type: String,
    trim: true
  },
  semester: {
    type: String,
    trim: true
  },
  section: {
    type: String,
    trim: true
  },
  verified: {
    type: Boolean,
    default: false
  },
  verificationToken: String,
  mobileNumber: {
    type: String,
    required: [true, "Mobile number is required"],
    trim: true,
    unique: true,
    sparse: false,
    match: [/^[0-9]{10}$/, "Please enter a valid 10-digit mobile number"]
  },
  profileImage: {
    type: String,
    default: null
  },
  passwordResetOTP: String,
  passwordResetOTPExpires: Date,
  passwordResetToken: String,
  paymentStatus: {
    type: String,
    enum: ["none", "pending", "completed", "failed"],
    default: "none"
  },
  paymentTransactionId: String,
  walletBalance: {
    type: Number,
    default: 0,
    min: 0
  },
  upiId: {
    type: String,
    trim: true,
    sparse: true
  },
  lastActivityTimestamp: {
    type: Date,
    default: null
  },
  solvedProblems: [{
    problemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Problem"
    },
    solvedAt: {
      type: Date,
      default: Date.now
    },
    earnedReward: Number,
    timeTaken: Number // Time taken in minutes
  }],
  role: {
    type: String,
    enum: ["student", "admin"],
    default: "student"
  }
}, {
  timestamps: true
});

module.exports = mongoose.model("User", UserSchema);
