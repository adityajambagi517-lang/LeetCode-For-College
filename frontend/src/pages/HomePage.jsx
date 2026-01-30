import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../index.css';

export default function HomePage() {
    const navigate = useNavigate();

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)' }}>
            <div className="container" style={{ maxWidth: '1100px', textAlign: 'center' }}>
                {/* Header */}
                <div className="fade-in" style={{ marginBottom: '3rem' }}>
                    <h1 style={{
                        fontSize: '3.5rem',
                        fontWeight: '800',
                        background: 'var(--gradient-primary)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        marginBottom: '1rem'
                    }}>
                        🚀 CodeReward Platform
                    </h1>
                    <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
                        Learn coding, solve problems, and earn rewards. Choose your path below.
                    </p>
                </div>

                {/* Role Cards - 3 columns */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginTop: '3rem' }}>
                    {/* Student Card */}
                    <div
                        className="card fade-in"
                        onClick={() => navigate('/login/student')}
                        style={{
                            cursor: 'pointer',
                            padding: '2rem',
                            transition: 'all var(--transition-normal)',
                            position: 'relative'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-8px)';
                            e.currentTarget.style.borderColor = 'var(--primary)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.borderColor = 'var(--border)';
                        }}
                    >
                        <div style={{ position: 'absolute', top: '1rem', right: '1rem' }}>
                            <span className="badge badge-easy">FREE</span>
                        </div>
                        <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>🎓</div>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.75rem', color: 'var(--text-primary)' }}>
                            Student Portal
                        </h2>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: '1.6', fontSize: '0.9rem' }}>
                            For college students with edu email
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                            <div className="flex items-center gap-2">
                                <span style={{ color: 'var(--success)' }}>✓</span>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Earn ₹10-50 per problem</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span style={{ color: 'var(--success)' }}>✓</span>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Track your progress</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span style={{ color: 'var(--success)' }}>✓</span>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Get help from teachers</span>
                            </div>
                        </div>
                        <button className="btn btn-primary w-full">
                            Continue as Student →
                        </button>
                    </div>

                    {/* Teacher Card */}
                    <div
                        className="card fade-in"
                        onClick={() => navigate('/login/teacher')}
                        style={{
                            cursor: 'pointer',
                            padding: '2rem',
                            transition: 'all var(--transition-normal)',
                            animationDelay: '0.1s'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-8px)';
                            e.currentTarget.style.borderColor = 'var(--accent)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.borderColor = 'var(--border)';
                        }}
                    >
                        <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>👨‍🏫</div>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.75rem', color: 'var(--text-primary)' }}>
                            Teacher Portal
                        </h2>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: '1.6', fontSize: '0.9rem' }}>
                            Monitor and guide your students
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                            <div className="flex items-center gap-2">
                                <span style={{ color: 'var(--accent)' }}>✓</span>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Monitor all students</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span style={{ color: 'var(--accent)' }}>✓</span>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>View detailed analytics</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span style={{ color: 'var(--accent)' }}>✓</span>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Answer student queries</span>
                            </div>
                        </div>
                        <button className="btn btn-secondary w-full">
                            Continue as Teacher →
                        </button>
                    </div>

                    {/* Public User Card */}
                    <div
                        className="card fade-in"
                        onClick={() => navigate('/login/public')}
                        style={{
                            cursor: 'pointer',
                            padding: '2rem',
                            transition: 'all var(--transition-normal)',
                            animationDelay: '0.2s',
                            position: 'relative'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-8px)';
                            e.currentTarget.style.borderColor = 'var(--primary-light)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.borderColor = 'var(--border)';
                        }}
                    >
                        <div style={{ position: 'absolute', top: '1rem', right: '1rem' }}>
                            <span className="badge badge-medium">₹999</span>
                        </div>
                        <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>🌐</div>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.75rem', color: 'var(--text-primary)' }}>
                            Public Access
                        </h2>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: '1.6', fontSize: '0.9rem' }}>
                            For everyone with Gmail account
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                            <div className="flex items-center gap-2">
                                <span style={{ color: 'var(--primary-light)' }}>✓</span>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>One-time payment ₹999</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span style={{ color: 'var(--primary-light)' }}>✓</span>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>All platform features</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span style={{ color: 'var(--primary-light)' }}>✓</span>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Earn rewards too!</span>
                            </div>
                        </div>
                        <button className="btn btn-primary w-full">
                            Continue with Gmail →
                        </button>
                    </div>
                </div>

                {/* Footer */}
                <div style={{ marginTop: '4rem', padding: '2rem', borderTop: '1px solid var(--border)' }}>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                        Built with ❤️ for coding education • Powered by MERN Stack
                    </p>
                </div>
            </div>
        </div>
    );
}
