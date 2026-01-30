const express = require('express');
const router = express.Router();
const Teacher = require('../models/Teacher');
const { authMiddleware } = require('../middleware/auth');

// GET all teachers (for students to browse and select)
router.get('/all', authMiddleware, async (req, res) => {
    try {
        const teachers = await Teacher.find({ verified: true })
            .select('name email college department semesters')
            .lean();

        // Format teacher data with readable section info
        const formattedTeachers = teachers.map(teacher => ({
            _id: teacher._id,
            name: teacher.name,
            email: teacher.email,
            college: teacher.college,
            department: teacher.department,
            sections: teacher.semesters.map(s => ({
                semester: s.semester,
                section: s.section,
                subject: s.subject,
                courseCode: s.courseCode
            }))
        }));

        res.json({ teachers: formattedTeachers });
    } catch (error) {
        console.error('Error fetching teachers:', error);
        res.status(500).json({ error: 'Failed to fetch teachers' });
    }
});

// GET teacher by ID (detailed view)
router.get('/:teacherId', authMiddleware, async (req, res) => {
    try {
        const teacher = await Teacher.findById(req.params.teacherId)
            .select('name email college department semesters employeeId');

        if (!teacher) {
            return res.status(404).json({ error: 'Teacher not found' });
        }

        res.json({ teacher });
    } catch (error) {
        console.error('Error fetching teacher:', error);
        res.status(500).json({ error: 'Failed to fetch teacher details' });
    }
});

module.exports = router;
