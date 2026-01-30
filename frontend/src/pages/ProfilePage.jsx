import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import ProfileImageUpload from '../components/ProfileImageUpload';
import { useToast } from '../components/ToastNotification';
import './ProfilePage.css';

export default function ProfilePage() {
    const navigate = useNavigate();
    const toast = useToast();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        mobileNumber: '',
        studentId: '',
        semester: '',
        section: ''
    });

    const [passwordData, setPasswordData] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    useEffect(() => {
        fetchUserData();
    }, []);

    const fetchUserData = async () => {
        try {
            const response = await api.get('/auth/me');
            setUser(response.data.user);
            setFormData({
                name: response.data.user.name || '',
                mobileNumber: response.data.user.mobileNumber || '',
                studentId: response.data.user.studentId || '',
                semester: response.data.user.semester || '',
                section: response.data.user.section || ''
            });
        } catch (error) {
            console.error('Error fetching user data:', error);
            toast.error('Failed to load profile');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handlePasswordChange = (e) => {
        setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            const response = await api.put('/user-profile/update', formData);
            setUser(response.data.user);
            setEditing(false);
            toast.success('Profile updated successfully!');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to update profile');
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error('New passwords do not match');
            return;
        }

        if (passwordData.newPassword.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        try {
            await api.post('/user-profile/change-password', {
                oldPassword: passwordData.oldPassword,
                newPassword: passwordData.newPassword
            });
            toast.success('Password changed successfully!');
            setChangingPassword(false);
            setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to change password');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center" style={{ minHeight: '100vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    if (!user) return null;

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
                <h1 style={{ fontSize: '1.5rem', fontWeight: '700' }}>
                    👤 My Profile
                </h1>
                <button onClick={() => navigate('/student/dashboard')} className="btn btn-secondary">
                    ← Dashboard
                </button>
            </nav>

            <div className="container" style={{ paddingTop: '3rem', paddingBottom: '3rem', maxWidth: '900px' }}>
                {/* Profile Header with Image */}
                <div className="card fade-in" style={{ padding: '2rem', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', marginBottom: '2rem' }}>
                        <ProfileImageUpload
                            currentImage={user.profileImage}
                            onImageUpdate={(imageUrl) => setUser({ ...user, profileImage: imageUrl })}
                        />
                        <div style={{ flex: 1 }}>
                            <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{user.name}</h2>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{user.email}</p>
                            <span className="badge badge-primary">{user.userType}</span>
                        </div>
                    </div>
                </div>

                {/* Profile Information */}
                <div className="card slide-up" style={{ padding: '2rem', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.25rem' }}>Profile Information</h3>
                        {!editing && (
                            <button onClick={() => setEditing(true)} className="btn btn-secondary">
                                ✏️ Edit Profile
                            </button>
                        )}
                    </div>

                    {editing ? (
                        <form onSubmit={handleUpdateProfile}>
                            <div style={{ display: 'grid', gap: '1.5rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                                        Full Name
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        className="input"
                                        required
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                                        Mobile Number
                                    </label>
                                    <input
                                        type="tel"
                                        name="mobileNumber"
                                        value={formData.mobileNumber}
                                        onChange={handleChange}
                                        className="input"
                                        pattern="[0-9]{10}"
                                        maxLength="10"
                                        required
                                    />
                                </div>

                                {user.userType !== 'teacher' && (
                                    <>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                                                Student ID
                                            </label>
                                            <input
                                                type="text"
                                                name="studentId"
                                                value={formData.studentId}
                                                onChange={handleChange}
                                                className="input"
                                            />
                                        </div>

                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                            <div>
                                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                                                    Semester
                                                </label>
                                                <select
                                                    name="semester"
                                                    value={formData.semester}
                                                    onChange={handleChange}
                                                    className="input"
                                                >
                                                    <option value="">Select</option>
                                                    {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                                                        <option key={sem} value={sem}>{sem}</option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div>
                                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                                                    Section
                                                </label>
                                                <select
                                                    name="section"
                                                    value={formData.section}
                                                    onChange={handleChange}
                                                    className="input"
                                                >
                                                    <option value="">Select</option>
                                                    {['A', 'B', 'C', 'D', 'E'].map(sec => (
                                                        <option key={sec} value={sec}>{sec}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="submit" className="btn btn-primary">
                                    💾 Save Changes
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setEditing(false)}
                                    className="btn btn-secondary"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="profile-details">
                            <div className="detail-row">
                                <span className="detail-label">Email</span>
                                <span className="detail-value">{user.email}</span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">Mobile Number</span>
                                <span className="detail-value">{user.mobileNumber || 'Not provided'}</span>
                            </div>
                            {user.studentId && (
                                <div className="detail-row">
                                    <span className="detail-label">Student ID</span>
                                    <span className="detail-value">{user.studentId}</span>
                                </div>
                            )}
                            {user.semester && (
                                <div className="detail-row">
                                    <span className="detail-label">Semester</span>
                                    <span className="detail-value">{user.semester}</span>
                                </div>
                            )}
                            {user.section && (
                                <div className="detail-row">
                                    <span className="detail-label">Section</span>
                                    <span className="detail-value">{user.section}</span>
                                </div>
                            )}
                            <div className="detail-row">
                                <span className="detail-label">Wallet Balance</span>
                                <span className="detail-value">₹{user.walletBalance?.toFixed(2) || '0.00'}</span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">Problems Solved</span>
                                <span className="detail-value">{user.solvedProblems?.length || 0}</span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">Account Status</span>
                                <span className="detail-value">{user.verified ? '✓ Verified' : 'Not Verified'}</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Change Password */}
                <div className="card scale-in" style={{ padding: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.25rem' }}>Security</h3>
                        {!changingPassword && (
                            <button onClick={() => setChangingPassword(true)} className="btn btn-secondary">
                                🔒 Change Password
                            </button>
                        )}
                    </div>

                    {changingPassword ? (
                        <form onSubmit={handleChangePassword}>
                            <div style={{ display: 'grid', gap: '1.5rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                                        Current Password
                                    </label>
                                    <input
                                        type="password"
                                        name="oldPassword"
                                        value={passwordData.oldPassword}
                                        onChange={handlePasswordChange}
                                        className="input"
                                        placeholder="Enter current password"
                                        required
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                                        New Password
                                    </label>
                                    <input
                                        type="password"
                                        name="newPassword"
                                        value={passwordData.newPassword}
                                        onChange={handlePasswordChange}
                                        className="input"
                                        placeholder="Enter new password (min 6 characters)"
                                        required
                                        minLength="6"
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                                        Confirm New Password
                                    </label>
                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        value={passwordData.confirmPassword}
                                        onChange={handlePasswordChange}
                                        className="input"
                                        placeholder="Confirm new password"
                                        required
                                        minLength="6"
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="submit" className="btn btn-primary">
                                    🔐 Update Password
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setChangingPassword(false);
                                        setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
                                    }}
                                    className="btn btn-secondary"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    ) : (
                        <p style={{ color: 'var(--text-muted)' }}>
                            Keep your account secure by using a strong password
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
