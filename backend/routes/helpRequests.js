const express = require("express");
const router = express.Router();
const HelpRequest = require("../models/HelpRequest");
const User = require("../models/User");
const { authMiddleware } = require("../middleware/auth");

// CREATE HELP REQUEST (Student)
router.post("/create", authMiddleware, async (req, res) => {
    try {
        const { problemId, problemTitle, question, code, language } = req.body;

        if (!problemId || !problemTitle || !question) {
            return res.status(400).json({ error: "Problem and question are required" });
        }

        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        const helpRequest = new HelpRequest({
            student: user._id,
            studentName: user.name,
            studentEmail: user.email,
            problem: problemId,
            problemTitle,
            question,
            code,
            language,
            semester: user.semester,
            section: user.section
        });

        await helpRequest.save();

        res.status(201).json({
            message: "Help request submitted successfully",
            requestId: helpRequest._id
        });
    } catch (error) {
        console.error("Error creating help request:", error);
        res.status(500).json({ error: "Server error" });
    }
});

// GET STUDENT'S OWN HELP REQUESTS
router.get("/my-requests", authMiddleware, async (req, res) => {
    try {
        const requests = await User.findById(req.userId)
            .populate("problem", "title difficulty")
            .sort({ createdAt: -1 });

        const helpRequests = await HelpRequest.find({ student: req.userId })
            .populate("problem", "title difficulty")
            .populate("respondedBy", "name email")
            .sort({ createdAt: -1 });

        res.json({ requests: helpRequests });
    } catch (error) {
        console.error("Error fetching help requests:", error);
        res.status(500).json({ error: "Server error" });
    }
});

// GET HELP REQUESTS FOR A SPECIFIC PROBLEM (Student)
router.get("/problem/:problemId", authMiddleware, async (req, res) => {
    try {
        const requests = await HelpRequest.find({
            student: req.userId,
            problem: req.params.problemId
        })
            .populate("respondedBy", "name")
            .sort({ createdAt: -1 });

        res.json({ requests });
    } catch (error) {
        console.error("Error fetching problem help requests:", error);
        res.status(500).json({ error: "Server error" });
    }
});

module.exports = router;
