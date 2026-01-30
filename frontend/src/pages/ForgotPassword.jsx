import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../components/ToastNotification';

export default function ForgotPassword() {
    const navigate = useNavigate();
    const toast = useToast();
    const [step, setStep] = useState('request'); // 'request', 'verify', 'reset'
    const [loading, setLoading] = useState(false);
    const [identifier, setIdentifier] = useState('');
    const [otp, setOTP] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [resetToken, setResetToken] = useState('');
    const [showOTP, setShowOTP] = useState('');

    const handleRequestOTP = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await api.post('/auth/forgot-password', { identifier });
            toast.success(response.data.message);
            setShowOTP(response.data.otp); // For development - REMOVE IN PRODUCTION
            setStep('verify');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to send OTP');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await api.post('/auth/verify-otp', { identifier, otp });
            toast.success(response.data.message);
            setResetToken(response.data.resetToken);
            setStep('reset');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Invalid OTP');
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        if (newPassword.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        setLoading(true);

        try {
            const response = await api.post('/auth/reset-password', {
                resetToken,
                newPassword
            });
            toast.success(response.data.message);
            setTimeout(() => navigate('/login/student'), 2000);
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to reset password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
            <div className="card scale-in" style={{ maxWidth: '500px', width: '100%', padding: '3rem' }}>
                {/* Back Button */}
                <button
                    onClick={() => navigate('/login/student')}
                    className="btn btn-secondary"
                    style={{ marginBottom: '2rem', padding: '0.5rem 1rem' }}
                >
                    ← Back to Login
                </button>

                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                    <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>🔑</div>
                    <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
                        Forgot Password
                    </h1>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        {step === 'request' && 'Enter your email, mobile number, or student ID'}
                        {step === 'verify' && 'Enter the OTP sent to your email'}
                        {step === 'reset' && 'Create a new password'}
                    </p>
                </div>

                {/* Step 1: Request OTP */}
                {step === 'request' && (
                    <form onSubmit={handleRequestOTP}>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                                Email / Mobile / Student ID
                            </label>
                            <input
                                type="text"
                                value={identifier}
                                onChange={(e) => setIdentifier(e.target.value)}
                                className="input"
                                placeholder="student@university.edu or 9876543210 or STU001"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary w-full"
                            disabled={loading}
                        >
                            {loading ? 'Sending OTP...' : 'Send OTP'}
                        </button>
                    </form>
                )}

                {/* Step 2: Verify OTP */}
                {step === 'verify' && (
                    <form onSubmit={handleVerifyOTP}>
                        {showOTP && (
                            <div style={{
                                padding: '1rem',
                                background: 'rgba(16, 185, 129, 0.1)',
                                border: '1px solid var(--success)',
                                borderRadius: 'var(--radius-md)',
                                marginBottom: '1.5rem',
                                color: 'var(--success)',
                                textAlign: 'center'
                            }}>
                                <strong>Development Mode:</strong> Your OTP is {showOTP}
                            </div>
                        )}

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                                Enter 6-digit OTP
                            </label>
                            <input
                                type="text"
                                value={otp}
                                onChange={(e) => setOTP(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                className="input"
                                placeholder="123456"
                                style={{ fontSize: '1.5rem', letterSpacing: '0.5rem', textAlign: 'center' }}
                                maxLength="6"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary w-full"
                            disabled={loading || otp.length !== 6}
                        >
                            {loading ? 'Verifying...' : 'Verify OTP'}
                        </button>

                        <button
                            type="button"
                            onClick={() => setStep('request')}
                            style={{
                                width: '100%',
                                marginTop: '1rem',
                                background: 'none',
                                border: 'none',
                                color: 'var(--text-muted)',
                                cursor: 'pointer',
                                fontSize: '0.875rem'
                            }}
                        >
                            Didn't receive OTP? Try again
                        </button>
                    </form>
                )}

                {/* Step 3: Reset Password */}
                {step === 'reset' && (
                    <form onSubmit={handleResetPassword}>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                                New Password
                            </label>
                            <input
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="input"
                                placeholder="••••••••"
                                required
                                minLength="6"
                            />
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                                Confirm New Password
                            </label>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="input"
                                placeholder="••••••••"
                                required
                                minLength="6"
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary w-full"
                            disabled={loading}
                        >
                            {loading ? 'Resetting Password...' : 'Reset Password'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
