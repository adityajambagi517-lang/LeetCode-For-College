const socketIO = require('socket.io');
const Message = require('../models/Message');
const ChatRoom = require('../models/ChatRoom');
const User = require('../models/User');
const Teacher = require('../models/Teacher');

const setupSocketIO = (server) => {
    const io = socketIO(server, {
        cors: {
            origin: process.env.FRONTEND_URL || 'http://localhost:5173',
            methods: ['GET', 'POST'],
            credentials: true
        }
    });

    // Store online users
    const onlineUsers = new Map();

    io.on('connection', (socket) => {
        console.log('🔌 User connected:', socket.id);

        // User joins with userId and userType
        socket.on('user:join', async ({ userId, userType }) => {
            try {
                onlineUsers.set(userId, {
                    socketId: socket.id,
                    userType,
                    userId
                });

                socket.userId = userId;
                socket.userType = userType;

                console.log(`✅ ${userType} ${userId} joined`);

                // Join all user's chat rooms
                const chatRooms = await ChatRoom.find({
                    $or: [
                        { student: userId },
                        { teacher: userId }
                    ]
                });

                chatRooms.forEach(room => {
                    socket.join(`room_${room._id}`);
                });

                // Broadcast online status
                io.emit('user:online', { userId, userType });
            } catch (error) {
                console.error('Error in user:join:', error);
            }
        });

        // Join specific chat room
        socket.on('chat:join', async (roomId) => {
            socket.join(`room_${roomId}`);
            console.log(`User ${socket.userId} joined room ${roomId}`);
        });

        // Send message
        socket.on('message:send', async (data) => {
            try {
                const { chatRoomId, content, messageType, codeSnippet } = data;

                // Create message in database
                const message = new Message({
                    chatRoom: chatRoomId,
                    sender: socket.userId,
                    senderType: socket.userType,
                    content,
                    messageType: messageType || 'text',
                    codeSnippet
                });

                await message.save();

                // Populate sender info
                await message.populate('sender', 'name email');

                // Update chat room
                const updatedRoom = await ChatRoom.findByIdAndUpdate(chatRoomId, {
                    lastMessage: message._id,
                    $inc: {
                        [`unreadCount.${socket.userType === 'student' ? 'teacher' : 'student'}`]: 1
                    }
                }, { new: true }).populate('student teacher problem');

                // Emit to room (for those already in the chat window)
                io.to(`room_${chatRoomId}`).emit('message:received', {
                    message,
                    chatRoomId
                });

                // Target the specific recipient (for inbox notification/refresh)
                const recipientId = socket.userType === 'student' ? updatedRoom.teacher._id : updatedRoom.student._id;
                const recipientInfo = onlineUsers.get(recipientId.toString());

                if (recipientInfo) {
                    io.to(recipientInfo.socketId).emit('message:notify', {
                        message,
                        chatRoomId,
                        chatRoom: updatedRoom
                    });
                }

                console.log(`Message sent in room ${chatRoomId}`);
            } catch (error) {
                console.error('Error sending message:', error);
                socket.emit('message:error', { error: error.message });
            }
        });

        // Typing indicator
        socket.on('typing:start', (chatRoomId) => {
            socket.to(`room_${chatRoomId}`).emit('typing:user', {
                userId: socket.userId,
                userType: socket.userType,
                isTyping: true
            });
        });

        socket.on('typing:stop', (chatRoomId) => {
            socket.to(`room_${chatRoomId}`).emit('typing:user', {
                userId: socket.userId,
                userType: socket.userType,
                isTyping: false
            });
        });

        // Mark messages as read
        socket.on('messages:read', async ({ chatRoomId }) => {
            try {
                await Message.updateMany(
                    {
                        chatRoom: chatRoomId,
                        sender: { $ne: socket.userId },
                        isRead: false
                    },
                    { isRead: true }
                );

                await ChatRoom.findByIdAndUpdate(chatRoomId, {
                    [`unreadCount.${socket.userType}`]: 0
                });

                socket.to(`room_${chatRoomId}`).emit('messages:read', { chatRoomId });
            } catch (error) {
                console.error('Error marking messages as read:', error);
            }
        });

        // Video call signaling
        socket.on('call:initiate', ({ chatRoomId, callType }) => {
            socket.to(`room_${chatRoomId}`).emit('call:incoming', {
                from: socket.userId,
                callType,
                chatRoomId
            });
        });

        socket.on('call:accept', ({ chatRoomId, to }) => {
            socket.to(`room_${chatRoomId}`).emit('call:accepted', {
                from: socket.userId
            });
        });

        socket.on('call:reject', ({ chatRoomId }) => {
            socket.to(`room_${chatRoomId}`).emit('call:rejected', {
                from: socket.userId
            });
        });

        socket.on('call:end', ({ chatRoomId }) => {
            socket.to(`room_${chatRoomId}`).emit('call:ended', {
                from: socket.userId
            });
        });

        // WebRTC signaling
        socket.on('webrtc:offer', ({ chatRoomId, offer }) => {
            socket.to(`room_${chatRoomId}`).emit('webrtc:offer', {
                from: socket.userId,
                offer
            });
        });

        socket.on('webrtc:answer', ({ chatRoomId, answer }) => {
            socket.to(`room_${chatRoomId}`).emit('webrtc:answer', {
                from: socket.userId,
                answer
            });
        });

        socket.on('webrtc:ice-candidate', ({ chatRoomId, candidate }) => {
            socket.to(`room_${chatRoomId}`).emit('webrtc:ice-candidate', {
                from: socket.userId,
                candidate
            });
        });

        // Disconnect
        socket.on('disconnect', () => {
            if (socket.userId) {
                onlineUsers.delete(socket.userId);
                io.emit('user:offline', {
                    userId: socket.userId,
                    userType: socket.userType
                });
                console.log(`❌ ${socket.userType} ${socket.userId} disconnected`);
            }
        });
    });

    return io;
};

module.exports = setupSocketIO;
