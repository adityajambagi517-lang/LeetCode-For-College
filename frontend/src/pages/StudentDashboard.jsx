import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import ProfileCard from '../components/ProfileCard';
import StreakDisplay from '../components/StreakDisplay';
import WithdrawalModal from '../components/WithdrawalModal';
import { StatsCardSkeleton } from '../components/SkeletonLoader';
import { useToast } from '../components/ToastNotification';
import socketService from '../services/socket';

export default function StudentDashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showProfile, setShowProfile] = useState(false);
    const [showWithdrawal, setShowWithdrawal] = useState(false);
    const toast = useToast();

    useEffect(() => {
        fetchUserData();

        // Show profile card on first load
        const hasSeenProfileToday = localStorage.getItem('profileShownToday');
        const today = new Date().toDateString();

        if (hasSeenProfileToday !== today) {
            setTimeout(() => {
                setShowProfile(true);
                localStorage.setItem('profileShownToday', today);
            }, 500);
        }
    }, []);

    useEffect(() => {
        // Connect to socket for real-time chat
        const userId = user?.id;
        if (userId) {
            socketService.connect(userId, 'student');
        }

        return () => {
            socketService.disconnect();
        };
    }, [user]);

    const fetchUserData = async () => {
        try {
            const response = await api.get('/auth/me');
            setUser(response.data.user);
            localStorage.setItem('user', JSON.stringify(response.data.user));
        } catch (error) {
            console.error('Error fetching user data:', error);
            toast.error('Failed to load user data');
            const userData = localStorage.getItem('user');
            if (userData) {
                setUser(JSON.parse(userData));
            }
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        toast.success('Logged out successfully');
        navigate('/');
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center" style={{ minHeight: '100vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
            {/* Profile Card Modal */}
            {showProfile && (
                <ProfileCard onClose={() => setShowProfile(false)} />
            )}

            {/* Withdrawal Modal */}
            <WithdrawalModal
                isOpen={showWithdrawal}
                onClose={() => setShowWithdrawal(false)}
                currentBalance={user?.walletBalance || 0}
                onSuccess={fetchUserData}
            />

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
                    🚀 CodeReward
                </h1>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setShowProfile(true)}
                        className="btn btn-secondary"
                        style={{ padding: '0.5rem 1rem' }}
                    >
                        👤 Profile
                    </button>
                    <button onClick={handleLogout} className="btn btn-secondary">
                        Logout
                    </button>
                </div>
            </nav>

            <div className="container" style={{ paddingTop: '3rem', paddingBottom: '3rem' }}>
                {/* Welcome Section */}
                <div className="card fade-in" style={{ marginBottom: '2rem', padding: '2rem' }}>
                    <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
                        Welcome back, {user?.name?.split(' ')[0]}! 👋
                    </h2>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        Ready to solve some problems and earn rewards today?
                    </p>
                </div>

                {/* Streak Display */}
                <div className="slide-up" style={{ marginBottom: '2rem' }}>
                    <StreakDisplay />
                </div>

                {/* Stats Grid */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '1.5rem',
                    marginBottom: '2rem'
                }}>
                    {loading ? (
                        <>
                            <StatsCardSkeleton />
                            <StatsCardSkeleton />
                            <StatsCardSkeleton />
                        </>
                    ) : (
                        <>
                            <div className="card card-hover" style={{ padding: '1.5rem' }}>
                                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>💰</div>
                                <div style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.25rem' }}>
                                    ₹{user?.walletBalance?.toFixed(2) || '0.00'}
                                </div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                    Wallet Balance
                                </div>
                                <button
                                    className="btn btn-primary"
                                    style={{ marginTop: '1rem', width: '100%', padding: '0.5rem', fontSize: '0.875rem' }}
                                    onClick={() => setShowWithdrawal(true)}
                                >
                                    💸 Withdraw
                                </button>
                            </div>

                            <div className="card card-hover" style={{ padding: '1.5rem' }}>
                                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>✅</div>
                                <div style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.25rem' }}>
                                    {user?.solvedProblems?.length || 0}
                                </div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                    Problems Solved
                                </div>
                            </div>

                            <div className="card card-hover" style={{ padding: '1.5rem' }}>
                                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🏆</div>
                                <div style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.25rem' }}>
                                    Premium
                                </div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                    Account Status
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Quick Actions */}
                <div className="card scale-in" style={{ padding: '2rem' }}>
                    <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Quick Actions</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                        <button
                            className="btn btn-primary smooth-transition"
                            onClick={() => navigate('/student/problems')}
                        >
                            📝 Solve Problems
                        </button>
                        <button
                            className="btn btn-secondary smooth-transition"
                            onClick={() => navigate('/student/progress')}
                        >
                            📊 View Progress
                        </button>
                        <button
                            className="btn btn-secondary smooth-transition"
                            onClick={() => navigate('/student/leaderboard')}
                        >
                            🏆 Leaderboard
                        </button>
                        <button
                            className="btn btn-secondary smooth-transition"
                            onClick={() => setShowWithdrawal(true)}
                        >
                            💰 Withdraw Funds
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
