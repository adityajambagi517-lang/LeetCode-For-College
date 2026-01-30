import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function PublicLogin() {
    const navigate = useNavigate();
    const [step, setStep] = useState('login'); // 'login' or 'payment'
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [paymentData, setPaymentData] = useState(null);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleCreateOrder = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await api.post('/auth/payment/create-order', {
                email: formData.email,
                name: formData.name
            });

            setPaymentData(response.data);
            setStep('payment');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to create payment order');
        } finally {
            setLoading(false);
        }
    };

    const handleMockPayment = async () => {
        setLoading(true);
        try {
            // In mock mode, auto-verify payment
            const response = await api.post('/auth/payment/verify', {
                orderId: paymentData.orderId,
                paymentId: 'mock_' + Date.now(),
                signature: 'mock_signature',
                userId: paymentData.userId
            });

            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));

            alert('Payment successful! Welcome to CodeReward!');
            navigate('/student/dashboard');
        } catch (err) {
            setError(err.response?.data?.error || 'Payment verification failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
            <div className="card" style={{ maxWidth: '500px', width: '100%', padding: '3rem' }}>
                {/* Back Button */}
                <button
                    onClick={() => navigate('/')}
                    className="btn btn-secondary"
                    style={{ marginBottom: '2rem', padding: '0.5rem 1rem' }}
                >
                    ← Back
                </button>

                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                    <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>🌐</div>
                    <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
                        {step === 'login' ? 'Public Access Registration' : 'Complete Payment'}
                    </h1>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        {step === 'login' ? 'One-time payment of ₹999 for lifetime access' : 'Secure payment gateway'}
                    </p>
                </div>

                {/* Error Message */}
                {error && (
                    <div style={{
                        padding: '1rem',
                        background: 'rgba(239, 68, 68, 0.1)',
                        border: '1px solid var(--error)',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: '1.5rem',
                        color: 'var(--error)'
                    }}>
                        {error}
                    </div>
                )}

                {step === 'login' ? (
                    <form onSubmit={handleCreateOrder}>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                                Full Name
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                className="input"
                                placeholder="John Doe"
                                required
                            />
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                                Gmail Address
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="input"
                                placeholder="yourname@gmail.com"
                                required
                            />
                        </div>

                        {/* Features List */}
                        <div style={{
                            background: 'var(--bg-tertiary)',
                            padding: '1.5rem',
                            borderRadius: 'var(--radius-md)',
                            marginBottom: '1.5rem'
                        }}>
                            <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                                What you get:
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                <div className="flex items-center gap-2">
                                    <span style={{ color: 'var(--success)' }}>✓</span>
                                    <span style={{ fontSize: '0.875rem' }}>Lifetime platform access</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span style={{ color: 'var(--success)' }}>✓</span>
                                    <span style={{ fontSize: '0.875rem' }}>Earn rewards for solving problems</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span style={{ color: 'var(--success)' }}>✓</span>
                                    <span style={{ fontSize: '0.875rem' }}>All problem categories</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span style={{ color: 'var(--success)' }}>✓</span>
                                    <span style={{ fontSize: '0.875rem' }}>Progress tracking dashboard</span>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary w-full"
                            disabled={loading}
                        >
                            {loading ? 'Processing...' : 'Proceed to Payment →'}
                        </button>
                    </form>
                ) : (
                    <div>
                        {/* Payment Summary */}
                        <div style={{
                            background: 'var(--bg-tertiary)',
                            padding: '1.5rem',
                            borderRadius: 'var(--radius-md)',
                            marginBottom: '1.5rem'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>Name:</span>
                                <span style={{ fontWeight: '600' }}>{formData.name}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>Email:</span>
                                <span style={{ fontWeight: '600' }}>{formData.email}</span>
                            </div>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                paddingTop: '1rem',
                                borderTop: '1px solid var(--border)',
                                marginTop: '1rem'
                            }}>
                                <span style={{ fontSize: '1.125rem', fontWeight: '600' }}>Total Amount:</span>
                                <span style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--primary-light)' }}>
                                    ₹{paymentData?.amount || 999}
                                </span>
                            </div>
                        </div>

                        {/* Mock Payment Notice */}
                        {paymentData?.mockMode && (
                            <div style={{
                                padding: '1rem',
                                background: 'rgba(245, 158, 11, 0.1)',
                                border: '1px solid var(--warning)',
                                borderRadius: 'var(--radius-md)',
                                marginBottom: '1.5rem',
                                textAlign: 'center'
                            }}>
                                <p style={{ color: 'var(--warning)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                                    ⚠️ Demo Mode - Payment Gateway Not Configured
                                </p>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    Click button below to simulate successful payment
                                </p>
                            </div>
                        )}

                        <button
                            onClick={handleMockPayment}
                            className="btn btn-success w-full"
                            disabled={loading}
                            style={{ marginBottom: '0.5rem' }}
                        >
                            {loading ? 'Processing...' : (paymentData?.mockMode ? '✓ Complete Demo Payment' : 'Pay Now')}
                        </button>

                        <button
                            onClick={() => setStep('login')}
                            className="btn btn-secondary w-full"
                            disabled={loading}
                        >
                            ← Back to Details
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
