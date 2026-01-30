import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import ChatInterface from '../components/ChatInterface';
import socketService from '../services/socket';

export default function StudentChatPage() {
    const navigate = useNavigate();
    const [chatRooms, setChatRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRoom, setSelectedRoom] = useState(null);

    useEffect(() => {
        loadChatRooms();

        // Listen for new messages
        socketService.on('message:received', handleNewMessage);
        socketService.on('message:notify', handleNewMessage);

        return () => {
            socketService.off('message:received', handleNewMessage);
            socketService.off('message:notify', handleNewMessage);
        };
    }, []);

    const loadChatRooms = async () => {
        try {
            const response = await api.get('/chat/rooms');
            setChatRooms(response.data.chatRooms);
        } catch (error) {
            console.error('Error loading chat rooms:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleNewMessage = () => {
        loadChatRooms();
    };

    const formatTime = (date) => {
        const d = new Date(date);
        const now = new Date();
        const diffMs = now - d;
        const diffMins = Math.floor(diffMs / 60000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
        return d.toLocaleDateString();
    };

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
            {/* Navbar */}
            <nav style={{
                background: 'var(--bg-secondary)',
                borderBottom: '1px solid var(--border)',
                padding: '1rem 2rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
            }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: '700' }}>
                    💬 My Help Requests
                </h1>
                <button onClick={() => navigate('/student/dashboard')} className="btn btn-secondary">
                    ← Dashboard
                </button>
            </nav>

            <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
                {loading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
                        <div className="spinner"></div>
                    </div>
                ) : chatRooms.length === 0 ? (
                    <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
                        <h3 style={{ marginBottom: '0.5rem' }}>No Active Chats</h3>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                            Ask for help on a problem to start chatting with a teacher
                        </p>
                        <button
                            onClick={() => navigate('/student/problems')}
                            className="btn btn-primary"
                        >
                            Browse Problems
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {chatRooms.map((room) => (
                            <div
                                key={room._id}
                                className="card"
                                style={{
                                    padding: '1.5rem',
                                    cursor: 'pointer',
                                    transition: 'all var(--transition-normal)',
                                    border: selectedRoom?._id === room._id ? '2px solid var(--primary)' : '1px solid var(--border)'
                                }}
                                onClick={() => setSelectedRoom(room)}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateX(4px)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateX(0)';
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                                            <h3 style={{ fontSize: '1.125rem', margin: 0 }}>
                                                👨‍🏫 {room.teacher?.name || 'Teacher'}
                                            </h3>
                                            {room.unreadCount?.student > 0 && (
                                                <span style={{
                                                    background: 'var(--error)',
                                                    color: 'white',
                                                    padding: '0.25rem 0.5rem',
                                                    borderRadius: '999px',
                                                    fontSize: '0.75rem',
                                                    fontWeight: '600'
                                                }}>
                                                    {room.unreadCount.student} new
                                                </span>
                                            )}
                                        </div>

                                        {room.problem && (
                                            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                                                📝 Problem: {room.problem.title}
                                            </div>
                                        )}

                                        <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                            {room.teacher?.email}
                                        </div>
                                    </div>

                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                            {formatTime(room.updatedAt)}
                                        </div>
                                        <span className={`badge badge-${room.status === 'active' ? 'success' : 'secondary'}`} style={{ marginTop: '0.5rem' }}>
                                            {room.status}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Chat Interface */}
            {selectedRoom && (
                <ChatInterface
                    chatRoomId={selectedRoom._id}
                    onClose={() => setSelectedRoom(null)}
                />
            )}
        </div>
    );
}
