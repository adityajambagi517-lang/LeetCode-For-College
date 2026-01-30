const mongoose = require('mongoose');

const ChatRoomSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Teacher',
        required: true
    },
    problem: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Problem'
    },
    status: {
        type: String,
        enum: ['active', 'resolved', 'closed'],
        default: 'active'
    },
    lastMessage: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Message'
    },
    unreadCount: {
        student: { type: Number, default: 0 },
        teacher: { type: Number, default: 0 }
    },
    participants: [{
        userId: mongoose.Schema.Types.ObjectId,
        userType: String,
        isOnline: { type: Boolean, default: false }
    }]
}, {
    timestamps: true
});

module.exports = mongoose.model('ChatRoom', ChatRoomSchema);
