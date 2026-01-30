import React, { useState } from 'react';
import api from '../services/api';
import { useToast } from './ToastNotification';
import './ProfileImageUpload.css';

export default function ProfileImageUpload({ currentImage, onImageUpdate }) {
    const [uploading, setUploading] = useState(false);
    const [preview, setPreview] = useState(currentImage);
    const toast = useToast();

    const handleFileSelect = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            toast.error('Please select an image file');
            return;
        }

        // Validate file size (5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Image size must be less than 5MB');
            return;
        }

        // Show preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreview(reader.result);
        };
        reader.readAsDataURL(file);

        // Upload image
        await uploadImage(file);
    };

    const uploadImage = async (file) => {
        setUploading(true);

        const formData = new FormData();
        formData.append('profileImage', file);

        try {
            const response = await api.post('/profile/upload-profile-image', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            toast.success('Profile image updated successfully!');
            onImageUpdate(response.data.imageUrl);
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to upload image');
            setPreview(currentImage); // Revert preview
        } finally {
            setUploading(false);
        }
    };

    const handleDeleteImage = async () => {
        if (!window.confirm('Are you sure you want to remove your profile image?')) {
            return;
        }

        try {
            await api.delete('/profile/delete-profile-image');
            toast.success('Profile image removed');
            setPreview(null);
            onImageUpdate(null);
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to delete image');
        }
    };

    const getImageUrl = (imagePath) => {
        if (!imagePath) return null;
        if (imagePath.startsWith('http')) return imagePath;
        return `http://localhost:3000${imagePath}`;
    };

    const displayImage = preview || currentImage;

    return (
        <div className="profile-image-upload">
            <div className="image-preview-container">
                {displayImage ? (
                    <img
                        src={getImageUrl(displayImage)}
                        alt="Profile"
                        className="profile-image-preview"
                    />
                ) : (
                    <div className="profile-image-placeholder">
                        <span className="placeholder-icon">📷</span>
                    </div>
                )}

                {uploading && (
                    <div className="upload-overlay">
                        <div className="spinner"></div>
                    </div>
                )}
            </div>

            <div className="image-actions">
                <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
                    {displayImage ? 'Change Image' : 'Upload Image'}
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        style={{ display: 'none' }}
                        disabled={uploading}
                    />
                </label>

                {displayImage && (
                    <button
                        onClick={handleDeleteImage}
                        className="btn"
                        style={{
                            background: 'rgba(239, 68, 68, 0.1)',
                            color: '#ef4444',
                            border: '1px solid rgba(239, 68, 68, 0.3)'
                        }}
                    >
                        Remove
                    </button>
                )}
            </div>

            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem', textAlign: 'center' }}>
                Max 5MB • JPG, PNG, GIF
            </p>
        </div>
    );
}
