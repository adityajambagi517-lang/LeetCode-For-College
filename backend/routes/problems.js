const express = require("express");
const router = express.Router();
const Problem = require("../models/Problem");
const { authMiddleware, teacherAuth, adminAuth } = require("../middleware/auth");
const problemController = require("../controllers/problemController");

// GET ALL PROBLEMS WITH FILTERING
router.get("/", authMiddleware, async (req, res) => {
  try {
    const { category, difficulty, search } = req.query;

    let filter = {};
    if (category && category !== 'All') filter.category = category;
    if (difficulty && difficulty !== 'All') filter.difficulty = difficulty;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Check if user is teacher - userType is set by authMiddleware from JWT
    const isTeacher = req.userType === 'teacher';

    let problems = await Problem.find(filter)
      .select(isTeacher ? '' : '-solution') // Hide solution from students
      .sort({ createdAt: -1 });

    res.json({
      problems,
      count: problems.length,
      isTeacher
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error", message: err.message });
  }
});

// GET SINGLE PROBLEM BY ID
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const isTeacher = req.userType === 'teacher';

    let problem = await Problem.findById(req.params.id);

    if (!problem) {
      return res.status(404).json({ error: "Problem not found" });
    }

    // Hide solution from students
    if (!isTeacher) {
      problem = problem.toObject();
      delete problem.solution;
    }

    res.json({ problem, isTeacher });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error", message: err.message });
  }
});

// GET PROBLEMS BY CATEGORY
router.get("/category/:category", authMiddleware, async (req, res) => {
  try {
    const { category } = req.params;
    const { difficulty } = req.query;

    let filter = { category };
    if (difficulty && difficulty !== 'All') filter.difficulty = difficulty;

    const isTeacher = req.userType === 'teacher';

    const problems = await Problem.find(filter)
      .select(isTeacher ? '' : '-solution')
      .sort({ difficulty: 1, createdAt: -1 });

    res.json({
      problems,
      category,
      count: problems.length
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// GET PROBLEM STATISTICS
router.get("/stats/overview", authMiddleware, async (req, res) => {
  try {
    const stats = await Problem.aggregate([
      {
        $group: {
          _id: { category: '$category', difficulty: '$difficulty' },
          count: { $sum: 1 },
          totalReward: { $sum: '$reward' }
        }
      },
      { $sort: { '_id.category': 1, '_id.difficulty': 1 } }
    ]);

    const total = await Problem.countDocuments();

    res.json({ stats, total });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// ADD PROBLEM (ADMIN ONLY)
router.post("/add", authMiddleware, adminAuth, async (req, res) => {
  try {
    const problem = new Problem(req.body);
    await problem.save();
    res.status(201).json({ message: "Problem added successfully", problem });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error", message: err.message });
  }
});

// UPDATE PROBLEM (ADMIN ONLY)
router.put("/:id", authMiddleware, adminAuth, async (req, res) => {
  try {
    const problem = await Problem.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!problem) {
      return res.status(404).json({ error: "Problem not found" });
    }

    res.json({ message: "Problem updated successfully", problem });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error", message: err.message });
  }
});

// DELETE PROBLEM (ADMIN ONLY)
router.delete("/:id", authMiddleware, adminAuth, async (req, res) => {
  try {
    const problem = await Problem.findByIdAndDelete(req.params.id);

    if (!problem) {
      return res.status(404).json({ error: "Problem not found" });
    }

    res.json({ message: "Problem deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// RUN CODE AGAINST SAMPLE TEST CASES (for testing)
router.post("/:problemId/run", authMiddleware, problemController.runCode);

// SUBMIT CODE AGAINST ALL TEST CASES (for grading)
router.post("/:problemId/submit", authMiddleware, problemController.submitCode);

// UPDATE PROBLEM PROGRESS (timer and code)
router.post("/:problemId/progress", authMiddleware, problemController.updateProgress);

// GET PROBLEM PROGRESS (timer and code)
router.get("/:problemId/progress", authMiddleware, problemController.getProgress);

// EXECUTE CODE AGAINST TEST CASES (legacy)
router.post("/:problemId/execute", authMiddleware, problemController.executeCode);

module.exports = router;
