const express = require('express');
const router = express.Router();
const ChatRoom = require('../models/ChatRoom');
const Message = require('../models/Message');
const HelpRequest = require('../models/HelpRequest');
const User = require('../models/User');
const Teacher = require('../models/Teacher');
const { authMiddleware } = require('../middleware/auth');

// Create chat room from help request
router.post('/create', authMiddleware, async (req, res) => {
    try {
        let { teacherId, problemId, initialMessage } = req.body;
        const studentId = req.userId;

        // If teacherId is not provided, find one for this student's section
        if (!teacherId) {
            const user = await User.findById(studentId);
            if (!user) return res.status(404).json({ error: 'User not found' });

            if (!user.semester || !user.section) {
                return res.status(400).json({ error: 'Please update your semester and section in profile to get help' });
            }

            // Find teacher for this semester and section
            const teacher = await Teacher.findOne({
                'semesters.semester': user.semester,
                'semesters.section': user.section
            });

            if (!teacher) {
                return res.status(404).json({ error: 'No teacher assigned to your section yet' });
            }

            teacherId = teacher._id;
        }

        // Check if chat room already exists
        let chatRoom = await ChatRoom.findOne({
            student: studentId,
            teacher: teacherId,
            problem: problemId,
            status: 'active'
        });

        if (!chatRoom) {
            chatRoom = new ChatRoom({
                student: studentId,
                teacher: teacherId,
                problem: problemId,
                participants: [
                    { userId: studentId, userType: 'student' },
                    { userId: teacherId, userType: 'teacher' }
                ]
            });
            await chatRoom.save();
        }

        // Create initial message if provided
        if (initialMessage) {
            const message = new Message({
                chatRoom: chatRoom._id,
                sender: studentId,
                senderType: 'student',
                content: initialMessage
            });
            await message.save();
            chatRoom.lastMessage = message._id;
            await chatRoom.save();
        }

        await chatRoom.populate('student teacher problem');

        res.json({ chatRoom });
    } catch (error) {
        console.error('Error creating chat room:', error);
        res.status(500).json({ error: 'Failed to create chat room' });
    }
});

// Get user's chat rooms (with section filtering for teachers)
router.get('/rooms', authMiddleware, async (req, res) => {
    try {
        const userId = req.userId;
        const userType = req.userType;
        const { semester, section } = req.query;

        let query = userType === 'teacher'
            ? { teacher: userId }
            : { student: userId };

        const chatRooms = await ChatRoom.find(query)
            .populate('student', 'name email semester section')
            .populate('teacher', 'name email')
            .populate('problem', 'title category')
            .populate('lastMessage')
            .sort({ updatedAt: -1 });

        // Filter by section if teacher requests specific section
        let filteredRooms = chatRooms;
        if (userType === 'teacher' && (semester || section)) {
            filteredRooms = chatRooms.filter(room => {
                if (semester && room.student?.semester !== semester) return false;
                if (section && room.student?.section !== section) return false;
                return true;
            });
        }

        res.json({ chatRooms: filteredRooms });
    } catch (error) {
        console.error('Error fetching chat rooms:', error);
        res.status(500).json({ error: 'Failed to fetch chat rooms' });
    }
});

// Get messages in a chat room
router.get('/:roomId/messages', authMiddleware, async (req, res) => {
    try {
        const { roomId } = req.params;
        const { limit = 50, before } = req.query;

        const query = { chatRoom: roomId };
        if (before) {
            query.createdAt = { $lt: new Date(before) };
        }

        const messages = await Message.find(query)
            .populate('sender', 'name email')
            .sort({ createdAt: -1 })
            .limit(parseInt(limit));

        res.json({ messages: messages.reverse() });
    } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).json({ error: 'Failed to fetch messages' });
    }
});

// Close chat room
router.patch('/:roomId/close', authMiddleware, async (req, res) => {
    try {
        const { roomId } = req.params;

        const chatRoom = await ChatRoom.findByIdAndUpdate(
            roomId,
            { status: 'closed' },
            { new: true }
        );

        res.json({ chatRoom });
    } catch (error) {
        console.error('Error closing chat room:', error);
        res.status(500).json({ error: 'Failed to close chat room' });
    }
});

// Get teacher's sections and students (for filtering)
router.get('/teacher/sections', authMiddleware, async (req, res) => {
    try {
        if (req.userType !== 'teacher') {
            return res.status(403).json({ error: 'Only teachers can access this' });
        }

        const teacher = await Teacher.findById(req.userId);
        if (!teacher) {
            return res.status(404).json({ error: 'Teacher not found' });
        }

        // Get unique sections taught by this teacher
        const sections = teacher.semesters.map(s => ({
            semester: s.semester,
            section: s.section,
            subject: s.subject
        }));

        // Get students in these sections
        const sectionQueries = sections.map(s => ({
            semester: s.semester,
            section: s.section
        }));

        const students = await User.find({
            $or: sectionQueries
        }).select('name email semester section studentId');

        res.json({
            sections,
            students,
            totalSections: sections.length,
            totalStudents: students.length
        });
    } catch (error) {
        console.error('Error fetching teacher sections:', error);
        res.status(500).json({ error: 'Failed to fetch sections' });
    }
});

module.exports = router;
