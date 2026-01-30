import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import socketService from '../services/socket';

export default function ChatInterface({ chatRoomId, onClose }) {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [otherUserTyping, setOtherUserTyping] = useState(false);
    const [loading, setLoading] = useState(true);
    const [chatRoom, setChatRoom] = useState(null);
    const messagesEndRef = useRef(null);
    const typingTimeoutRef = useRef(null);
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        loadChatRoom();
        loadMessages();
        joinSocketRoom();

        // Socket listeners
        socketService.on('message:received', handleNewMessage);
        socketService.on('typing:user', handleTypingIndicator);

        return () => {
            socketService.off('message:received', handleNewMessage);
            socketService.off('typing:user', handleTypingIndicator);
        };
    }, [chatRoomId]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const loadChatRoom = async () => {
        try {
            const response = await api.get(`/chat/rooms`);
            const room = response.data.chatRooms.find(r => r._id === chatRoomId);
            setChatRoom(room);
        } catch (error) {
            console.error('Error loading chat room:', error);
        }
    };

    const loadMessages = async () => {
        try {
            const response = await api.get(`/chat/${chatRoomId}/messages`);
            setMessages(response.data.messages);
            socketService.markMessagesRead(chatRoomId);
        } catch (error) {
            console.error('Error loading messages:', error);
        } finally {
            setLoading(false);
        }
    };

    const joinSocketRoom = () => {
        socketService.joinChatRoom(chatRoomId);
    };

    const handleNewMessage = ({ message, chatRoomId: roomId }) => {
        if (roomId === chatRoomId) {
            setMessages(prev => [...prev, message]);
            socketService.markMessagesRead(chatRoomId);
        }
    };

    const handleTypingIndicator = ({ userId, isTyping: typing }) => {
        if (userId !== user.id) {
            setOtherUserTyping(typing);
        }
    };

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        socketService.sendMessage(chatRoomId, newMessage.trim());
        setNewMessage('');
        socketService.stopTyping(chatRoomId);
    };

    const handleTyping = (e) => {
        setNewMessage(e.target.value);

        if (!isTyping) {
            setIsTyping(true);
            socketService.startTyping(chatRoomId);
        }

        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
            setIsTyping(false);
            socketService.stopTyping(chatRoomId);
        }, 1000);
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const getOtherUser = () => {
        if (!chatRoom) return null;
        const userType = localStorage.getItem('userType');
        return userType === 'student' ? chatRoom.teacher : chatRoom.student;
    };

    const otherUser = getOtherUser();

    return (
        <div style={{
            position: 'fixed',
            bottom: 0,
            right: '2rem',
            width: '400px',
            height: '600px',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 -4px 20px rgba(0,0,0,0.3)',
            zIndex: 1000
        }}>
            {/* Chat Header */}
            <div style={{
                padding: '1rem',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'var(--bg-primary)'
            }}>
                <div>
                    <div style={{ fontWeight: '600', fontSize: '1.125rem' }}>
                        💬 {otherUser?.name || 'Chat'}
                    </div>
                    {chatRoom?.problem && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {chatRoom.problem.title}
                        </div>
                    )}
                </div>
                <button
                    onClick={onClose}
                    className="btn btn-secondary"
                    style={{ padding: '0.25rem 0.75rem' }}
                >
                    ✕
                </button>
            </div>

            {/* Messages */}
            <div style={{
                flex: 1,
                overflowY: 'auto',
                padding: '1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem'
            }}>
                {loading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
                        <div className="spinner"></div>
                    </div>
                ) : messages.length === 0 ? (
                    <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                        No messages yet. Start the conversation!
                    </div>
                ) : (
                    messages.map((msg, idx) => {
                        const isOwn = msg.sender._id === user.id || msg.sender === user.id;
                        return (
                            <div
                                key={idx}
                                style={{
                                    alignSelf: isOwn ? 'flex-end' : 'flex-start',
                                    maxWidth: '70%'
                                }}
                            >
                                {!isOwn && (
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                                        {msg.sender.name || 'User'}
                                    </div>
                                )}
                                <div style={{
                                    background: isOwn ? 'var(--primary)' : 'var(--bg-tertiary)',
                                    color: isOwn ? 'white' : 'var(--text-primary)',
                                    padding: '0.75rem 1rem',
                                    borderRadius: 'var(--radius-md)',
                                    wordBreak: 'break-word'
                                }}>
                                    {msg.content}
                                </div>
                                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                    {new Date(msg.createdAt).toLocaleTimeString()}
                                </div>
                            </div>
                        );
                    })
                )}
                {otherUserTyping && (
                    <div style={{
                        alignSelf: 'flex-start',
                        background: 'var(--bg-tertiary)',
                        padding: '0.75rem 1rem',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '0.875rem',
                        color: 'var(--text-secondary)'
                    }}>
                        Typing...
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form
                onSubmit={handleSendMessage}
                style={{
                    padding: '1rem',
                    borderTop: '1px solid var(--border)',
                    display: 'flex',
                    gap: '0.5rem'
                }}
            >
                <input
                    type="text"
                    value={newMessage}
                    onChange={handleTyping}
                    placeholder="Type a message..."
                    className="input"
                    style={{ flex: 1 }}
                />
                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={!newMessage.trim()}
                >
                    Send
                </button>
            </form>
        </div>
    );
}
