const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/auth");
const Submission = require("../models/Submission");
const Problem = require("../models/Problem");
const User = require("../models/User");
const rewardCalculator = require("../services/rewardCalculator");
const streakService = require("../services/streakService");

// SUBMIT SOLUTION (Enhanced with reward calculation)
router.post("/submit", authMiddleware, async (req, res) => {
  try {
    const {
      problemId,
      problemTitle,
      language,
      status,
      code,
      timeTakenMinutes,
      testCasesPassed,
      totalTestCases,
      executionTime,
      memoryUsed
    } = req.body;

    if (!problemId || !problemTitle || !language || !status) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Get problem details
    const problem = await Problem.findById(problemId);
    if (!problem) {
      return res.status(404).json({ message: "Problem not found" });
    }

    // Calculate reward if submission is accepted
    let rewardData = {
      baseReward: 0,
      penalty: 0,
      finalReward: 0,
      penaltyReason: "Not accepted",
      timeTaken: timeTakenMinutes || 0
    };

    if (status === "Accepted") {
      rewardData = rewardCalculator.calculateReward(
        problem.difficulty,
        timeTakenMinutes || 0
      );
    }

    const submission = new Submission({
      user: req.userId,
      userEmail: req.body.email || 'unknown',
      problem: problemId,
      problemTitle,
      language,
      code: code || "",
      status,
      timeTakenToSolve: timeTakenMinutes || 0,
      executionTime: executionTime || 0,
      memoryUsed: memoryUsed || 0,
      testCasesPassed: testCasesPassed || 0,
      totalTestCases: totalTestCases || 0,
      baseReward: rewardData.baseReward,
      penaltyApplied: rewardData.penalty,
      rewardEarned: rewardData.finalReward,
      penaltyReason: rewardData.penaltyReason,
      submittedAt: new Date()
    });

    await submission.save();

    // If accepted, update user's wallet and problem-solving record
    if (status === "Accepted") {
      const user = await User.findById(req.userId);

      // Check if user already solved this problem
      const alreadySolved = user.solvedProblems.some(
        (sp) => sp.problemId.toString() === problemId
      );

      if (!alreadySolved) {
        // Add to wallet
        user.walletBalance += rewardData.finalReward;

        // Add to solved problems
        user.solvedProblems.push({
          problemId: problemId,
          solvedAt: new Date(),
          earnedReward: rewardData.finalReward,
          timeTaken: timeTakenMinutes || 0
        });

        // Update last activity
        user.lastActivityTimestamp = new Date();

        await user.save();

        // Update problem solve count
        problem.solveCount += 1;
        await problem.save();

        // Update streak
        const streakUpdate = await streakService.updateStreakAfterSolve(
          req.userId,
          timeTakenMinutes || 0
        );

        return res.status(201).json({
          message: "Submission recorded successfully!",
          submission,
          reward: rewardData,
          newWalletBalance: user.walletBalance,
          streak: {
            current: streakUpdate.streak.currentStreak,
            increased: streakUpdate.streakIncreased,
            wasBroken: streakUpdate.wasBroken
          }
        });
      } else {
        // Already solved, no reward
        return res.status(201).json({
          message: "Submission recorded (already solved, no reward)",
          submission,
          reward: { ...rewardData, finalReward: 0 },
          newWalletBalance: user.walletBalance,
          alreadySolved: true
        });
      }
    }

    // Not accepted submission
    res.status(201).json({
      message: "Submission recorded",
      submission,
      reward: rewardData
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET ALL SUBMISSIONS
router.get("/", authMiddleware, async (req, res) => {
  try {
    const submissions = await Submission.find()
      .populate("problem", "title difficulty")
      .populate("user", "name email")
      .sort({ submittedAt: -1 });
    res.json(submissions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET user's submissions
router.get("/my", authMiddleware, async (req, res) => {
  try {
    const submissions = await Submission.find({ user: req.userId })
      .populate("problem", "title difficulty")
      .sort({ submittedAt: -1 });
    res.json(submissions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET submission by ID
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate("problem")
      .populate("user", "name email");

    if (!submission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    res.json(submission);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
