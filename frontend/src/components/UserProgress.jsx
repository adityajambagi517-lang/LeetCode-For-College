import { useState } from 'react';
import { authAPI } from '../services/api';
import './UserProgress.css';

function UserProgress() {
    const [email, setEmail] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSolveProblem = async () => {
        if (!email) return;
        setLoading(true);
        try {
            const response = await authAPI.solve(email);
            setResult({ type: 'solve', data: response.data });
        } catch (error) {
            setResult({ type: 'error', data: error.response?.data?.message || 'Error solving problem' });
        } finally {
            setLoading(false);
        }
    };

    const handleCheckRefund = async () => {
        if (!email) return;
        setLoading(true);
        try {
            const response = await authAPI.getRefundStatus(email);
            setResult({ type: 'refund', data: response.data });
        } catch (error) {
            setResult({ type: 'error', data: error.response?.data?.message || 'Error checking refund' });
        } finally {
            setLoading(false);
        }
    };

    const handleCheckPlacement = async () => {
        if (!email) return;
        setLoading(true);
        try {
            const response = await authAPI.getPlacementScore(email);
            setResult({ type: 'placement', data: response.data });
        } catch (error) {
            setResult({ type: 'error', data: error.response?.data?.message || 'Error checking placement' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="user-progress-container">
            <h2>📊 User Progress Tracker</h2>
            <div className="progress-form">
                <input
                    type="email"
                    placeholder="Enter user email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <div className="button-group">
                    <button onClick={handleSolveProblem} disabled={loading || !email} className="btn-success">
                        ✅ Mark Problem Solved
                    </button>
                    <button onClick={handleCheckRefund} disabled={loading || !email} className="btn-info">
                        💰 Check Refund Eligibility
                    </button>
                    <button onClick={handleCheckPlacement} disabled={loading || !email} className="btn-warning">
                        🎯 Check Placement Score
                    </button>
                </div>
            </div>

            {result && (
                <div className={`result-box ${result.type === 'error' ? 'error' : 'success'}`}>
                    {result.type === 'error' ? (
                        <p>{result.data}</p>
                    ) : (
                        <pre>{JSON.stringify(result.data, null, 2)}</pre>
                    )}
                </div>
            )}
        </div>
    );
}

export default UserProgress;
