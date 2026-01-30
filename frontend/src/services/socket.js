import { io } from 'socket.io-client';

class SocketService {
    constructor() {
        this.socket = null;
        this.isConnected = false;
    }

    connect(userId, userType) {
        if (this.socket?.connected) return;

        this.socket = io(import.meta.env.VITE_API_URL || 'http://localhost:3000', {
            autoConnect: true,
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5
        });

        this.socket.on('connect', () => {
            console.log('✅ Socket connected');
            this.isConnected = true;
            this.socket.emit('user:join', { userId, userType });
        });

        this.socket.on('disconnect', () => {
            console.log('❌ Socket disconnected');
            this.isConnected = false;
        });

        this.socket.on('connect_error', (error) => {
            console.error('Socket connection error:', error);
        });

        return this.socket;
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
            this.isConnected = false;
        }
    }

    joinChatRoom(roomId) {
        if (this.socket) {
            this.socket.emit('chat:join', roomId);
        }
    }

    sendMessage(chatRoomId, content, messageType = 'text', codeSnippet = null) {
        if (this.socket) {
            this.socket.emit('message:send', {
                chatRoomId,
                content,
                messageType,
                codeSnippet
            });
        }
    }

    startTyping(chatRoomId) {
        if (this.socket) {
            this.socket.emit('typing:start', chatRoomId);
        }
    }

    stopTyping(chatRoomId) {
        if (this.socket) {
            this.socket.emit('typing:stop', chatRoomId);
        }
    }

    markMessagesRead(chatRoomId) {
        if (this.socket) {
            this.socket.emit('messages:read', { chatRoomId });
        }
    }

    // Video call methods
    initiateCall(chatRoomId, callType) {
        if (this.socket) {
            this.socket.emit('call:initiate', { chatRoomId, callType });
        }
    }

    acceptCall(chatRoomId, to) {
        if (this.socket) {
            this.socket.emit('call:accept', { chatRoomId, to });
        }
    }

    rejectCall(chatRoomId) {
        if (this.socket) {
            this.socket.emit('call:reject', { chatRoomId });
        }
    }

    endCall(chatRoomId) {
        if (this.socket) {
            this.socket.emit('call:end', { chatRoomId });
        }
    }

    // WebRTC signaling
    sendOffer(chatRoomId, offer) {
        if (this.socket) {
            this.socket.emit('webrtc:offer', { chatRoomId, offer });
        }
    }

    sendAnswer(chatRoomId, answer) {
        if (this.socket) {
            this.socket.emit('webrtc:answer', { chatRoomId, answer });
        }
    }

    sendIceCandidate(chatRoomId, candidate) {
        if (this.socket) {
            this.socket.emit('webrtc:ice-candidate', { chatRoomId, candidate });
        }
    }

    // Event listeners
    on(event, callback) {
        if (this.socket) {
            this.socket.on(event, callback);
        }
    }

    off(event, callback) {
        if (this.socket) {
            this.socket.off(event, callback);
        }
    }
}

export default new SocketService();
