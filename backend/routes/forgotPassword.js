// Add these routes to auth.js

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

        // In production, send OTP via SMS/Email
        // For now, return it in response (REMOVE IN PRODUCTION!)
        console.log(`Password reset OTP for ${user.email}: ${otp}`);

        // Send OTP via email/SMS
        try {
            const nodemailer = require("nodemailer");

            // Create transporter (use your email service)
            const transporter = nodemailer.createTransporter({
                service: 'gmail',
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASSWORD
                }
            });

            const mailOptions = {
                from: process.env.EMAIL_USER,
                to: user.email,
                subject: 'Password Reset OTP - CodeReward',
                html: `
          <h2>Password Reset Request</h2>
          <p>Hello ${user.name},</p>
          <p>Your OTP for password reset is: <strong>${otp}</strong></p>
          <p>This OTP will expire in 10 minutes.</p>
          <p>If you didn't request this, please ignore this email.</p>
        `
            };

            await transporter.sendMail(mailOptions);

            res.json({
                message: "OTP sent successfully to your registered email",
                identifier: user.email,
                // REMOVE IN PRODUCTION - For testing only
                otp: otp
            });
        } catch (emailError) {
            console.error("Email sending failed:", emailError);
            // Still return success but with OTP for development
            res.json({
                message: "OTP generated (email service not configured)",
                otp: otp, // REMOVE IN PRODUCTION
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
