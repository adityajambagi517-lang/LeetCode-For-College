const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { authMiddleware } = require("../middleware/auth");
const User = require("../models/User");

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, "../uploads/profiles");
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file upload
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, "profile-" + req.userId + "-" + uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    // Accept images only
    if (file.mimetype.startsWith("image/")) {
        cb(null, true);
    } else {
        cb(new Error("Only image files are allowed!"), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    }
});

// UPLOAD PROFILE IMAGE
router.post("/upload-profile-image", authMiddleware, upload.single("profileImage"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "No file uploaded" });
        }

        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        // Delete old profile image if exists
        if (user.profileImage) {
            const oldImagePath = path.join(__dirname, "../uploads/profiles", path.basename(user.profileImage));
            if (fs.existsSync(oldImagePath)) {
                fs.unlinkSync(oldImagePath);
            }
        }

        // Update user with new image path
        const imageUrl = `/uploads/profiles/${req.file.filename}`;
        user.profileImage = imageUrl;
        await user.save();

        res.json({
            message: "Profile image uploaded successfully",
            imageUrl: imageUrl
        });
    } catch (error) {
        console.error("Profile image upload error:", error);
        res.status(500).json({ error: "Failed to upload image" });
    }
});

// DELETE PROFILE IMAGE
router.delete("/delete-profile-image", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        if (!user.profileImage) {
            return res.status(400).json({ error: "No profile image to delete" });
        }

        // Delete image file
        const imagePath = path.join(__dirname, "../uploads/profiles", path.basename(user.profileImage));
        if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
        }

        // Update user
        user.profileImage = null;
        await user.save();

        res.json({ message: "Profile image deleted successfully" });
    } catch (error) {
        console.error("Profile image delete error:", error);
        res.status(500).json({ error: "Failed to delete image" });
    }
});

module.exports = router;
