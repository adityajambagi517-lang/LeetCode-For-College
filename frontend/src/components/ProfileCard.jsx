import React, { useEffect, useState } from 'react';
import api from '../services/api';
import StreakDisplay from './StreakDisplay';
import ProfileImageUpload from './ProfileImageUpload';
import './ProfileCard.css';

export default function ProfileCard({ onClose }) {
    const [user, setUser] = useState(null);
    const [streakStats, setStreakStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProfileData();
    }, []);

    const fetchProfileData = async () => {
        try {
            const [userResponse, streakResponse] = await Promise.all([
                api.get('/auth/me'),
                api.get('/streaks/stats')
            ]);

            setUser(userResponse.data.user);
            setStreakStats(streakResponse.data);
        } catch (error) {
            console.error('Error fetching profile data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="profile-card-overlay">
                <div className="profile-card scale-in">
                    <div className="profile-header">
                        <div className="skeleton" style={{ width: '80px', height: '80px', borderRadius: '50%' }} />
                        <div style={{ flex: 1 }}>
                            <div className="skeleton" style={{ width: '150px', height: '24px', marginBottom: '8px' }} />
                            <div className="skeleton" style={{ width: '200px', height: '16px' }} />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="profile-card-overlay" onClick={onClose}>
            <div className="profile-card scale-in" onClick={(e) => e.stopPropagation()}>
                <button className="profile-close" onClick={onClose}>×</button>

                {/* Header */}
                <div className="profile-header">
                    <div className="profile-avatar">
                        {user.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="profile-info">
                        <h2 className="profile-name">{user.name}</h2>
                        <p className="profile-email">{user.email}</p>
                        {user.semester && (
                            <p className="profile-meta">
                                Semester {user.semester} • Section {user.section}
                            </p>
                        )}
                    </div>
                </div>

                {/* Streak */}
                <div className="profile-section">
                    <StreakDisplay />
                </div>

                {/* Stats Grid */}
                <div className="profile-stats">
                    <div className="stat-card">
                        <div className="stat-icon">💰</div>
                        <div className="stat-value">₹{user.walletBalance?.toFixed(2) || '0.00'}</div>
                        <div className="stat-label">Wallet Balance</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon">✅</div>
                        <div className="stat-value">{user.solvedProblems?.length || 0}</div>
                        <div className="stat-label">Problems Solved</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon">🔥</div>
                        <div className="stat-value">{streakStats?.longestStreak || 0}</div>
                        <div className="stat-label">Longest Streak</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon">📅</div>
                        <div className="stat-value">{streakStats?.totalDaysActive || 0}</div>
                        <div className="stat-label">Days Active</div>
                    </div>
                </div>

                {/* Additional Stats */}
                <div className="profile-details">
                    <div className="detail-row">
                        <span className="detail-label">Total Minutes Solved</span>
                        <span className="detail-value">{streakStats?.totalMinutesSolved || 0} min</span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-label">Account Type</span>
                        <span className="detail-value badge">{user.userType}</span>
                    </div>
                    {user.verified && (
                        <div className="detail-row">
                            <span className="detail-label">Status</span>
                            <span className="detail-value verified">✓ Verified</span>
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div className="profile-actions">
                    <button className="btn btn-primary" onClick={onClose}>
                        Continue Learning
                    </button>
                </div>
            </div>
        </div>
    );
}
