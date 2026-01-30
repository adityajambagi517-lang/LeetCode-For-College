import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useToast } from './ToastNotification';
import './TeacherSelector.css';

export default function TeacherSelector({ onSelectTeacher, onClose, problemId }) {
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedTeacher, setSelectedTeacher] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [creatingChat, setCreatingChat] = useState(false);
    const toast = useToast();
    const navigate = useNavigate();

    useEffect(() => {
        fetchTeachers();
    }, []);

    const fetchTeachers = async () => {
        try {
            const response = await api.get('/teachers/all');
            setTeachers(response.data.teachers);
        } catch (error) {
            console.error('Error fetching teachers:', error);
            toast.error('Failed to load teachers');
        } finally {
            setLoading(false);
        }
    };

    const handleAskForHelp = async () => {
        if (!selectedTeacher) {
            toast.error('Please select a teacher');
            return;
        }

        setCreatingChat(true);

        try {
            const response = await api.post('/chat/create', {
                teacherId: selectedTeacher._id,
                problemId: problemId,
                initialMessage: `Hi! I need help with this problem.`
            });

            toast.success(`Chat started with ${selectedTeacher.name}!`);

            // Navigate to student chats page
            navigate('/student/chats');

            if (onClose) onClose();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to create chat');
        } finally {
            setCreatingChat(false);
        }
    };

    const filteredTeachers = teachers.filter(teacher =>
        teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        teacher.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        teacher.sections.some(s => s.subject.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="teacher-selector-overlay" onClick={onClose}>
            <div className="teacher-selector-modal" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="teacher-selector-header">
                    <div>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
                            👨‍🏫 Select a Teacher
                        </h2>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                            Choose any teacher from your college to ask for help
                        </p>
                    </div>
                    <button onClick={onClose} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
                        ✕
                    </button>
                </div>

                {/* Search */}
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)' }}>
                    <input
                        type="text"
                        placeholder="Search by name, department, or subject..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="input"
                    />
                </div>

                {/* Teachers List */}
                <div className="teacher-selector-list">
                    {loading ? (
                        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
                            <div className="spinner"></div>
                        </div>
                    ) : filteredTeachers.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
                            <p>No teachers found</p>
                        </div>
                    ) : (
                        filteredTeachers.map((teacher) => (
                            <div
                                key={teacher._id}
                                className={`teacher-card ${selectedTeacher?._id === teacher._id ? 'selected' : ''}`}
                                onClick={() => setSelectedTeacher(teacher)}
                            >
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                        <h3 style={{ fontSize: '1.125rem', margin: 0 }}>
                                            {teacher.name}
                                        </h3>
                                        {selectedTeacher?._id === teacher._id && (
                                            <span style={{ color: 'var(--primary)', fontSize: '1.25rem' }}>✓</span>
                                        )}
                                    </div>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.75rem' }}>
                                        {teacher.department || teacher.college || 'Teacher'}
                                    </p>
                                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                        {teacher.sections.map((section, idx) => (
                                            <span
                                                key={idx}
                                                className="badge"
                                                style={{
                                                    background: 'var(--bg-tertiary)',
                                                    color: 'var(--text-secondary)',
                                                    fontSize: '0.75rem',
                                                    border: '1px solid var(--border)'
                                                }}
                                            >
                                                Sem {section.semester} - Sec {section.section} • {section.subject}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                <div className="teacher-selector-footer">
                    {selectedTeacher ? (
                        <div style={{ flex: 1 }}>
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                                Selected: <strong>{selectedTeacher.name}</strong>
                            </p>
                        </div>
                    ) : (
                        <div style={{ flex: 1 }}>
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                Select a teacher to continue
                            </p>
                        </div>
                    )}
                    <button
                        onClick={handleAskForHelp}
                        className="btn btn-primary"
                        disabled={!selectedTeacher || creatingChat}
                        style={{ padding: '0.75rem 2rem' }}
                    >
                        {creatingChat ? 'Starting Chat...' : '💬 Ask for Help'}
                    </button>
                </div>
            </div>
        </div>
    );
}
