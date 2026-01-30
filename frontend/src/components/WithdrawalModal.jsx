import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from './ToastNotification';
import './WithdrawalModal.css';

export default function WithdrawalModal({ isOpen, onClose, currentBalance, onSuccess }) {
    const [amount, setAmount] = useState('');
    const [upiId, setUpiId] = useState('');
    const [loading, setLoading] = useState(false);
    const [limits, setLimits] = useState(null);
    const [history, setHistory] = useState([]);
    const [showHistory, setShowHistory] = useState(false);
    const toast = useToast();

    useEffect(() => {
        if (isOpen) {
            fetchLimits();
            fetchHistory();
        }
    }, [isOpen]);

    const fetchLimits = async () => {
        try {
            const response = await api.get('/withdrawals/limits');
            setLimits(response.data);
        } catch (error) {
            console.error('Error fetching limits:', error);
        }
    };

    const fetchHistory = async () => {
        try {
            const response = await api.get('/withdrawals/history?limit=5');
            setHistory(response.data);
        } catch (error) {
            console.error('Error fetching history:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!amount || !upiId) {
            toast.error('Please fill all fields');
            return;
        }

        const amountNum = parseFloat(amount);

        if (amountNum < 100) {
            toast.error('Minimum withdrawal amount is ₹100');
            return;
        }

        if (amountNum > currentBalance) {
            toast.error('Insufficient balance');
            return;
        }

        setLoading(true);

        try {
            await api.post('/withdrawals/request', {
                amount: amountNum,
                upiId: upiId.trim()
            });

            toast.success('Withdrawal request submitted successfully!');
            setAmount('');
            setUpiId('');
            onSuccess?.();
            onClose();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit withdrawal request');
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async (withdrawalId) => {
        try {
            await api.put(`/withdrawals/${withdrawalId}/cancel`);
            toast.success('Withdrawal cancelled');
            fetchHistory();
            onSuccess?.();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to cancel withdrawal');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="withdrawal-modal-overlay" onClick={onClose}>
            <div className="withdrawal-modal scale-in" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>💸 Withdraw Funds</h2>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                <div className="modal-body">
                    {/* Balance Info */}
                    <div className="balance-info">
                        <div className="balance-label">Available Balance</div>
                        <div className="balance-amount">₹{currentBalance?.toFixed(2) || '0.00'}</div>
                    </div>

                    {/* Tabs */}
                    <div className="modal-tabs">
                        <button
                            className={`tab ${!showHistory ? 'active' : ''}`}
                            onClick={() => setShowHistory(false)}
                        >
                            New Withdrawal
                        </button>
                        <button
                            className={`tab ${showHistory ? 'active' : ''}`}
                            onClick={() => setShowHistory(true)}
                        >
                            History ({history.length})
                        </button>
                    </div>

                    {/* Withdrawal Form */}
                    {!showHistory && (
                        <form onSubmit={handleSubmit} className="withdrawal-form">
                            <div className="form-group">
                                <label htmlFor="amount">Amount (₹)</label>
                                <input
                                    type="number"
                                    id="amount"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder="Enter amount"
                                    min="100"
                                    step="1"
                                    required
                                />
                                <div className="form-hint">
                                    Minimum: ₹100 • Maximum: ₹{currentBalance?.toFixed(2) || '0'}
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="upiId">UPI ID</label>
                                <input
                                    type="text"
                                    id="upiId"
                                    value={upiId}
                                    onChange={(e) => setUpiId(e.target.value)}
                                    placeholder="yourname@upi"
                                    required
                                />
                                <div className="form-hint">
                                    Enter your UPI ID (e.g., 9876543210@paytm)
                                </div>
                            </div>

                            {limits && (
                                <div className="info-box">
                                    <div className="info-row">
                                        <span>Processing Time:</span>
                                        <span>{limits.processingTime}</span>
                                    </div>
                                    <div className="info-row">
                                        <span>Fee:</span>
                                        <span>₹{limits.withdrawalFee}</span>
                                    </div>
                                    <div className="info-row">
                                        <span>You'll Receive:</span>
                                        <span className="highlight">₹{amount ? (parseFloat(amount) - (limits.withdrawalFee || 0)).toFixed(2) : '0.00'}</span>
                                    </div>
                                </div>
                            )}

                            <button
                                type="submit"
                                className="btn btn-primary btn-full"
                                disabled={loading}
                            >
                                {loading ? 'Processing...' : 'Request Withdrawal'}
                            </button>
                        </form>
                    )}

                    {/* Withdrawal History */}
                    {showHistory && (
                        <div className="withdrawal-history">
                            {history.length === 0 ? (
                                <div className="empty-state">
                                    <div className="empty-icon">📋</div>
                                    <p>No withdrawal history yet</p>
                                </div>
                            ) : (
                                history.map((withdrawal) => (
                                    <div key={withdrawal._id} className="history-item">
                                        <div className="history-info">
                                            <div className="history-amount">₹{withdrawal.amount.toFixed(2)}</div>
                                            <div className="history-upi">{withdrawal.upiId}</div>
                                            <div className="history-date">
                                                {new Date(withdrawal.createdAt).toLocaleDateString()}
                                            </div>
                                        </div>
                                        <div className="history-status">
                                            <span className={`status-badge status-${withdrawal.status}`}>
                                                {withdrawal.status}
                                            </span>
                                            {withdrawal.status === 'pending' && (
                                                <button
                                                    className="btn-cancel"
                                                    onClick={() => handleCancel(withdrawal._id)}
                                                >
                                                    Cancel
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
