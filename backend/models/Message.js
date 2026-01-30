const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
    chatRoom: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ChatRoom',
        required: true
    },
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    senderType: {
        type: String,
        enum: ['student', 'teacher'],
        required: true
    },
    content: {
        type: String,
        required: true
    },
    messageType: {
        type: String,
        enum: ['text', 'code', 'file'],
        default: 'text'
    },
    isRead: {
        type: Boolean,
        default: false
    },
    codeSnippet: {
        language: String,
        code: String
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Message', MessageSchema);
