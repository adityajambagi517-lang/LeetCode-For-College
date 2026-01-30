const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/User");
const Payment = require("../models/Payment");
const { sendVerificationEmail, sendPaymentConfirmation } = require("../services/emailService");
const { createPaymentOrder, verifyPayment, REGISTRATION_FEE } = require("../services/paymentService");
const { authMiddleware } = require("../middleware/auth");

// College email domains (configure these as needed)
const ALLOWED_COLLEGE_DOMAINS = process.env.ALLOWED_DOMAINS
  ? process.env.ALLOWED_DOMAINS.split(",")
  : ["@university.edu", "@college.ac.in"];

// REGISTER WITH COLLEGE EMAIL (FREE)
router.post("/register/college", async (req, res) => {
  try {
    const { name, email, password, studentId, semester, section, mobileNumber } = req.body;

    // Detailed validation with specific error messages
    if (!name) {
      return res.status(400).json({ error: "Name is required" });
    }
    if (name.length < 2) {
      return res.status(400).json({ error: "Name must be at least 2 characters long" });
    }
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }
    if (!password) {
      return res.status(400).json({ error: "Password is required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters long" });
    }
    if (!mobileNumber) {
      return res.status(400).json({ error: "Mobile number is required" });
    }
    if (!/^[0-9]{10}$/.test(mobileNumber)) {
      return res.status(400).json({ error: "Password must be at least 6 characters long" });
    }

    // Verify college email domain
    const isCollegeEmail = ALLOWED_COLLEGE_DOMAINS.some(domain => email.endsWith(domain));
    if (!isCollegeEmail) {
      return res.status(400).json({
        error: `Please use your college email address. Allowed domains: ${ALLOWED_COLLEGE_DOMAINS.join(", ")}`,
        allowedDomains: ALLOWED_COLLEGE_DOMAINS
      });
    }

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        error: "An account with this email already exists. Please login or use a different email."
      });
    }

    // Validate mobile number if provided
    if (mobileNumber && !/^[0-9]{10}$/.test(mobileNumber)) {
      return res.status(400).json({
        error: "Please enter a valid 10-digit mobile number"
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString("hex");

    // Create user
    const user = new User({
      name,
      email,
      password: hashedPassword,
      studentId,
      semester,
      section,
      mobileNumber: mobileNumber || undefined,
      userType: "college_free",
      verificationToken,
      verified: false
    });

    await user.save();

    // Send verification email (optional - can auto-verify for college emails)
    try {
      await sendVerificationEmail(email, verificationToken, name);
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
      // Continue even if email fails
    }

    res.status(201).json({
      message: "Registration successful! Please check your email to verify your account.",
      userId: user._id
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Server error", details: error.message });
  }
});

// VERIFY EMAIL
router.get("/verify-email/:token", async (req, res) => {
  try {
    const { token } = req.params;

    const user = await User.findOne({ verificationToken: token });
    if (!user) {
      return res.status(400).json({ error: "Invalid or expired verification token" });
    }

    user.verified = true;
    user.verificationToken = undefined;
    await user.save();

    res.json({ message: "Email verified successfully! You can now log in." });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email/Mobile and password required" });
    }

    // Find user by email OR mobile number
    const user = await User.findOne({
      $or: [
        { email: email.toLowerCase() },
        { mobileNumber: email } // email field can contain mobile number
      ]
    });
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Check if password exists (not OAuth user)
    if (!user.password) {
      return res.status(400).json({ error: "Please login with Google" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Check if email is verified (optional - can skip for testing)
    // if (!user.verified) {
    //   return res.status(403).json({ error: "Please verify your email first" });
    // }

    // Gmail users must complete payment
    if (user.userType === "gmail_paid" && user.paymentStatus !== "completed") {
      return res.status(403).json({
        error: "Payment required",
        requiresPayment: true,
        userId: user._id
      });
    }

    const token = jwt.sign(
      { userId: user._id, userType: user.userType },
      process.env.JWT_SECRET || "your-secret-key",
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        userType: user.userType,
        walletBalance: user.walletBalance,
        solvedProblems: user.solvedProblems
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// CREATE PAYMENT ORDER FOR GMAIL USER
router.post("/payment/create-order", async (req, res) => {
  try {
    const { email, name } = req.body;

    if (!email || !name) {
      return res.status(400).json({ error: "Email and name required" });
    }

    // Check if user exists
    let user = await User.findOne({ email });

    // If user doesn't exist, create new Gmail user
    if (!user) {
      user = new User({
        name,
        email,
        userType: "gmail_paid",
        verified: true, // OAuth users are auto-verified
        paymentStatus: "pending"
      });
      await user.save();
    }

    // Check if already paid
    if (user.paymentStatus === "completed") {
      return res.status(400).json({ error: "User already has access" });
    }

    // Create payment order
    const orderDetails = await createPaymentOrder(user._id, email);

    res.json({
      message: "Payment order created",
      userId: user._id,
      ...orderDetails,
      amount: REGISTRATION_FEE / 100 // in rupees
    });
  } catch (error) {
    console.error("Payment order error:", error);
    res.status(500).json({ error: "Failed to create payment order" });
  }
});

// VERIFY PAYMENT
router.post("/payment/verify", async (req, res) => {
  try {
    const { orderId, paymentId, signature, userId } = req.body;

    const isValid = await verifyPayment(orderId, paymentId, signature);

    if (!isValid) {
      return res.status(400).json({ error: "Payment verification failed" });
    }

    // Update user payment status
    const user = await User.findById(userId);
    if (user) {
      user.paymentStatus = "completed";
      user.paymentTransactionId = paymentId;
      await user.save();

      // Send confirmation email
      try {
        await sendPaymentConfirmation(user.email, user.name, REGISTRATION_FEE / 100);
      } catch (emailError) {
        console.error("Email error:", emailError);
      }

      // Generate JWT token for automatic login
      const token = jwt.sign(
        { userId: user._id, userType: user.userType },
        process.env.JWT_SECRET || "your-secret-key",
        { expiresIn: "7d" }
      );

      res.json({
        message: "Payment successful! Welcome to the platform.",
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          userType: user.userType,
          walletBalance: user.walletBalance,
          solvedProblems: user.solvedProblems
        }
      });
    } else {
      res.status(404).json({ error: "User not found" });
    }
  } catch (error) {
    console.error("Payment verification error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// GET CURRENT USER PROFILE
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .select("-password -verificationToken")
      .populate("solvedProblems.problemId", "title difficulty");

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        userType: user.userType,
        walletBalance: user.walletBalance,
        solvedProblems: user.solvedProblems,
        verified: user.verified,
        paymentStatus: user.paymentStatus
      }
    });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

// REQUEST PASSWORD RESET (Send OTP)
router.post("/forgot-password", async (req, res) => {
  try {
    const { identifier } = req.body; // Can be email, mobile number, or student ID

    if (!identifier) {
      return res.status(400).json({
        error: "Please provide your email, mobile number, or student ID"
      });
    }

    // Find user by email, mobile number, or student ID
    let user = await User.findOne({
      $or: [
        { email: identifier.toLowerCase() },
        { mobileNumber: identifier },
        { studentId: identifier }
      ]
    });

    if (!user) {
      return res.status(404).json({
        error: "No account found with this email, mobile number, or student ID"
      });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store OTP with 10 minute expiration
    user.passwordResetOTP = otp;
    user.passwordResetOTPExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save();

    // Log OTP for development
    console.log(`Password reset OTP for ${user.email}: ${otp}`);

    // Send OTP via email
    try {
      await sendVerificationEmail(user.email, otp, user.name);

      res.json({
        message: "OTP sent successfully to your registered email",
        identifier: user.email,
        // For testing only - REMOVE IN PRODUCTION
        otp: otp
      });
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
      res.json({
        message: "OTP generated (check console for development)",
        otp: otp, // For development only
        identifier: user.email
      });
    }
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({
      error: "Failed to process request. Please try again."
    });
  }
});

// VERIFY OTP
router.post("/verify-otp", async (req, res) => {
  try {
    const { identifier, otp } = req.body;

    if (!identifier || !otp) {
      return res.status(400).json({
        error: "Please provide identifier and OTP"
      });
    }

    // Find user
    let user = await User.findOne({
      $or: [
        { email: identifier.toLowerCase() },
        { mobileNumber: identifier },
        { studentId: identifier }
      ]
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check if OTP exists and is not expired
    if (!user.passwordResetOTP || !user.passwordResetOTPExpires) {
      return res.status(400).json({
        error: "No password reset request found. Please request a new OTP."
      });
    }

    if (Date.now() > user.passwordResetOTPExpires) {
      return res.status(400).json({
        error: "OTP has expired. Please request a new one."
      });
    }

    // Verify OTP
    if (user.passwordResetOTP !== otp) {
      return res.status(400).json({ error: "Invalid OTP" });
    }

    // Generate password reset token
    const resetToken = crypto.randomBytes(32).toString("hex");
    user.passwordResetToken = resetToken;

    // Clear OTP
    user.passwordResetOTP = undefined;
    user.passwordResetOTPExpires = undefined;

    await user.save();

    res.json({
      message: "OTP verified successfully",
      resetToken,
      userId: user._id
    });
  } catch (error) {
    console.error("OTP verification error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// RESET PASSWORD
router.post("/reset-password", async (req, res) => {
  try {
    const { resetToken, newPassword } = req.body;

    if (!resetToken || !newPassword) {
      return res.status(400).json({
        error: "Reset token and new password are required"
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        error: "Password must be at least 6 characters long"
      });
    }

    // Find user with reset token
    const user = await User.findOne({ passwordResetToken: resetToken });

    if (!user) {
      return res.status(400).json({
        error: "Invalid or expired reset token"
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password and clear reset token
    user.password = hashedPassword;
    user.passwordResetToken = undefined;
    await user.save();

    res.json({
      message: "Password reset successful! You can now login with your new password."
    });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
