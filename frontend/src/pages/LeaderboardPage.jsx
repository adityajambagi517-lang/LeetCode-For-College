import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function LeaderboardPage() {
    const navigate = useNavigate();
    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState(null);
    const [filter, setFilter] = useState('all'); // all, semester, section

    useEffect(() => {
        fetchLeaderboard();
        fetchCurrentUser();
    }, [filter]);

    const fetchCurrentUser = async () => {
        try {
            const response = await api.get('/auth/me');
            setCurrentUser(response.data.user);
        } catch (error) {
            console.error('Error fetching user:', error);
        }
    };

    const fetchLeaderboard = async () => {
        try {
            const response = await api.get('/users/leaderboard', {
                params: { filter }
            });
            setLeaderboard(response.data.leaderboard || []);
        } catch (error) {
            console.error('Error fetching leaderboard:', error);
            // For now, show empty state
            setLeaderboard([]);
        } finally {
            setLoading(false);
        }
    };

    const getMedalEmoji = (rank) => {
        if (rank === 1) return '🥇';
        if (rank === 2) return '🥈';
        if (rank === 3) return '🥉';
        return `#${rank}`;
    };

    const isCurrentUser = (userId) => {
        return currentUser && currentUser._id === userId;
    };

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="spinner"></div>
            </div>
        );
    }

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
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button onClick={() => navigate('/student/dashboard')} className="btn btn-secondary">
                        ← Dashboard
                    </button>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: '700', margin: 0 }}>
                        🏆 Leaderboard
                    </h1>
                </div>
            </nav>

            <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
                {/* Filters */}
                <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                        <button
                            className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setFilter('all')}
                        >
                            🌍 All Students
                        </button>
                        <button
                            className={`btn ${filter === 'semester' ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setFilter('semester')}
                        >
                            📚 My Semester
                        </button>
                        <button
                            className={`btn ${filter === 'section' ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setFilter('section')}
                        >
                            👥 My Section
                        </button>
                    </div>
                </div>

                {/* Leaderboard Table */}
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    {leaderboard.length > 0 ? (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ background: 'var(--bg-tertiary)', borderBottom: '2px solid var(--border)' }}>
                                        <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', color: 'var(--text-muted)', width: '80px' }}>Rank</th>
                                        <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Student</th>
                                        <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Semester</th>
                                        <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Section</th>
                                        <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Solved</th>
                                        <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Earnings</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {leaderboard.map((student, index) => {
                                        const rank = index + 1;
                                        const isMe = isCurrentUser(student._id);
                                        return (
                                            <tr
                                                key={student._id}
                                                style={{
                                                    borderBottom: '1px solid var(--border)',
                                                    background: isMe ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                                                    fontWeight: isMe ? '600' : '400'
                                                }}
                                            >
                                                <td style={{ padding: '1rem' }}>
                                                    <div style={{
                                                        fontSize: rank <= 3 ? '1.5rem' : '1rem',
                                                        fontWeight: '700'
                                                    }}>
                                                        {getMedalEmoji(rank)}
                                                    </div>
                                                </td>
                                                <td style={{ padding: '1rem' }}>
                                                    <div>
                                                        {student.name}
                                                        {isMe && (
                                                            <span style={{
                                                                marginLeft: '0.5rem',
                                                                fontSize: '0.75rem',
                                                                padding: '0.25rem 0.5rem',
                                                                background: 'var(--primary)',
                                                                color: 'white',
                                                                borderRadius: '999px'
                                                            }}>
                                                                You
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                        {student.email}
                                                    </div>
                                                </td>
                                                <td style={{ padding: '1rem', textAlign: 'center' }}>
                                                    {student.semester || '-'}
                                                </td>
                                                <td style={{ padding: '1rem', textAlign: 'center' }}>
                                                    {student.section || '-'}
                                                </td>
                                                <td style={{ padding: '1rem', textAlign: 'center' }}>
                                                    <div style={{ fontWeight: '600', color: 'var(--success)' }}>
                                                        {student.solvedProblems?.length || 0}
                                                    </div>
                                                </td>
                                                <td style={{ padding: '1rem', textAlign: 'right' }}>
                                                    <div style={{ fontWeight: '700', color: 'var(--primary)', fontSize: '1.125rem' }}>
                                                        ₹{student.walletBalance || 0}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '5rem 2rem', color: 'var(--text-muted)' }}>
                            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🏆</div>
                            <h3 style={{ marginBottom: '0.5rem' }}>No Data Available</h3>
                            <p>The leaderboard will be populated as students solve problems.</p>
                        </div>
                    )}
                </div>

                {/* Info Box */}
                <div style={{
                    marginTop: '2rem',
                    padding: '1.5rem',
                    background: 'rgba(99, 102, 241, 0.1)',
                    border: '1px solid var(--primary)',
                    borderRadius: 'var(--radius-lg)'
                }}>
                    <h4 style={{ marginBottom: '0.5rem', fontSize: '1rem' }}>📈 How Rankings Work</h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', margin: 0 }}>
                        Rankings are based on total earnings. Solve more problems to climb the leaderboard and earn rewards!
                    </p>
                </div>
            </div>
        </div>
    );
}
