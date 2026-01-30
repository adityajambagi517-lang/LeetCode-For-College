import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function ProgressPage() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const userRes = await api.get('/auth/me');
            setUser(userRes.data.user);

            const submissionsRes = await api.get('/submissions/my-submissions');
            setSubmissions(submissionsRes.data.submissions || []);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getDifficultyColor = (difficulty) => {
        switch (difficulty) {
            case 'Easy': return 'var(--success)';
            case 'Medium': return '#ffa116';
            case 'Hard': return 'var(--danger)';
            default: return 'var(--text-secondary)';
        }
    };

    const formatTime = (seconds) => {
        if (!seconds) return '0s';
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        if (hrs > 0) return `${hrs}h ${mins}m`;
        if (mins > 0) return `${mins}m ${secs}s`;
        return `${secs}s`;
    };

    const successRate = submissions.length > 0
        ? Math.round((submissions.filter(s => s.status === 'Accepted').length / submissions.length) * 100)
        : 0;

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
                        📊 My Progress
                    </h1>
                </div>
            </nav>

            <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
                {/* Stats Overview */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                    <div className="card" style={{ padding: '1.5rem' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>✅</div>
                        <div style={{ fontSize: '2rem', fontWeight: '700' }}>
                            {user?.solvedProblems?.length || 0}
                        </div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Problems Solved</div>
                    </div>

                    <div className="card" style={{ padding: '1.5rem' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📝</div>
                        <div style={{ fontSize: '2rem', fontWeight: '700' }}>
                            {submissions.length}
                        </div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Total Submissions</div>
                    </div>

                    <div className="card" style={{ padding: '1.5rem' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🎯</div>
                        <div style={{ fontSize: '2rem', fontWeight: '700' }}>
                            {successRate}%
                        </div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Success Rate</div>
                    </div>

                    <div className="card" style={{ padding: '1.5rem' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>💰</div>
                        <div style={{ fontSize: '2rem', fontWeight: '700' }}>
                            ₹{user?.walletBalance || 0}
                        </div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Total Earnings</div>
                    </div>
                </div>

                {/* Solved Problems */}
                <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Solved Problems</h2>
                    {user?.solvedProblems?.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {user.solvedProblems.map((sp, index) => (
                                <div key={index} style={{
                                    padding: '1rem',
                                    background: 'var(--bg-tertiary)',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--border)'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>
                                                Problem #{index + 1}
                                            </div>
                                            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                                Solved on {new Date(sp.solvedAt).toLocaleDateString()}
                                            </div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ color: 'var(--success)', fontWeight: '600' }}>
                                                +₹{sp.earnedReward}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📝</div>
                            <p>No problems solved yet. Start solving to see your progress here!</p>
                        </div>
                    )}
                </div>

                {/* Recent Submissions */}
                <div className="card" style={{ padding: '2rem' }}>
                    <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Recent Submissions</h2>
                    {submissions.length > 0 ? (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ borderBottom: '2px solid var(--border)' }}>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Problem</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Status</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Language</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {submissions.slice(0, 10).map((submission, index) => (
                                        <tr key={index} style={{ borderBottom: '1px solid var(--border)' }}>
                                            <td style={{ padding: '0.75rem' }}>{submission.problemTitle}</td>
                                            <td style={{ padding: '0.75rem' }}>
                                                <span style={{
                                                    padding: '0.25rem 0.75rem',
                                                    borderRadius: '999px',
                                                    fontSize: '0.75rem',
                                                    fontWeight: '600',
                                                    background: submission.status === 'Accepted' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                                    color: submission.status === 'Accepted' ? 'var(--success)' : 'var(--danger)'
                                                }}>
                                                    {submission.status}
                                                </span>
                                            </td>
                                            <td style={{ padding: '0.75rem', textTransform: 'capitalize' }}>{submission.language}</td>
                                            <td style={{ padding: '0.75rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                                {new Date(submission.submittedAt).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📤</div>
                            <p>No submissions yet. Start solving problems!</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
