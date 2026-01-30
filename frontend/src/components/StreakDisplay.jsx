import React, { useEffect, useState } from 'react';
import api from '../services/api';
import './StreakDisplay.css';

export default function StreakDisplay() {
    const [streakData, setStreakData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStreakData();
        // Refresh every minute
        const interval = setInterval(fetchStreakData, 60000);
        return () => clearInterval(interval);
    }, []);

    const fetchStreakData = async () => {
        try {
            const response = await api.get('/streaks/current');
            setStreakData(response.data);
        } catch (error) {
            console.error('Error fetching streak:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="streak-display skeleton-streak">
                <div className="streak-icon">🔥</div>
                <div className="streak-info">
                    <div className="skeleton" style={{ width: '60px', height: '20px' }} />
                    <div className="skeleton" style={{ width: '100px', height: '14px', marginTop: '4px' }} />
                </div>
            </div>
        );
    }

    if (!streakData) return null;

    const { currentStreak, minutesToday, minutesNeeded, qualifiedToday } = streakData;

    return (
        <div className={`streak-display ${currentStreak > 0 ? 'active' : ''}`}>
            <div className={`streak-icon ${currentStreak > 0 ? 'fire-pulse' : ''}`}>
                🔥
            </div>
            <div className="streak-info">
                <div className="streak-count">
                    {currentStreak} Day{currentStreak !== 1 ? 's' : ''}
                </div>
                {!qualifiedToday && (
                    <div className="streak-progress">
                        <span className="progress-text">
                            {minutesToday} / 25 min today
                        </span>
                        <div className="progress-bar" style={{ marginTop: '4px' }}>
                            <div
                                className="progress-fill"
                                style={{ width: `${Math.min((minutesToday / 25) * 100, 100)}%` }}
                            />
                        </div>
                    </div>
                )}
                {qualifiedToday && (
                    <div className="streak-qualified">
                        ✓ Today's goal complete!
                    </div>
                )}
            </div>
        </div>
    );
}
