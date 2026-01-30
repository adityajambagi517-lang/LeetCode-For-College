const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const { authMiddleware } = require("../middleware/auth");
const User = require("../models/User");
const Teacher = require("../models/Teacher");

// CHANGE PASSWORD (requires old password)
router.post("/change-password", authMiddleware, async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;

        if (!oldPassword || !newPassword) {
            return res.status(400).json({
                error: "Old password and new password are required"
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                error: "New password must be at least 6 characters long"
            });
        }

        // Find user
        let user;
        if (req.userType === 'teacher') {
            user = await Teacher.findById(req.userId);
        } else {
            user = await User.findById(req.userId);
        }

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        // Verify old password
        const isValidPassword = await bcrypt.compare(oldPassword, user.password);
        if (!isValidPassword) {
            return res.status(401).json({ error: "Current password is incorrect" });
        }

        // Check if new password is same as old
        const isSamePassword = await bcrypt.compare(newPassword, user.password);
        if (isSamePassword) {
            return res.status(400).json({
                error: "New password must be different from current password"
            });
        }

        // Hash and update password
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        await user.save();

        res.json({
            message: "Password changed successfully! Please login with your new password."
        });
    } catch (error) {
        console.error("Change password error:", error);
        res.status(500).json({ error: "Failed to change password" });
    }
});

// UPDATE PROFILE
router.put("/update", authMiddleware, async (req, res) => {
    try {
        const { name, email, mobileNumber, studentId, semester, section } = req.body;

        // Find user
        let user;
        if (req.userType === 'teacher') {
            user = await Teacher.findById(req.userId);
        } else {
            user = await User.findById(req.userId);
        }

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        // Update allowed fields
        if (name) user.name = name;
        if (mobileNumber) {
            // Check if mobile number is already taken by another user
            const existingMobile = await User.findOne({
                mobileNumber,
                _id: { $ne: req.userId }
            });
            if (existingMobile) {
                return res.status(400).json({
                    error: "This mobile number is already in use"
                });
            }
            user.mobileNumber = mobileNumber;
        }

        // Student-specific fields
        if (req.userType !== 'teacher') {
            if (studentId) user.studentId = studentId;
            if (semester) user.semester = semester;
            if (section) user.section = section;
        }

        await user.save();

        res.json({
            message: "Profile updated successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                mobileNumber: user.mobileNumber,
                studentId: user.studentId,
                semester: user.semester,
                section: user.section,
                userType: user.userType || req.userType,
                walletBalance: user.walletBalance,
                profileImage: user.profileImage
            }
        });
    } catch (error) {
        console.error("Update profile error:", error);
        res.status(500).json({ error: "Failed to update profile" });
    }
});

module.exports = router;
