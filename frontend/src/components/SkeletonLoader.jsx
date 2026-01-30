import React from 'react';
import './SkeletonLoader.css';

// Generic skeleton component
export const Skeleton = ({ width, height, className = '' }) => (
    <div
        className={`skeleton ${className}`}
        style={{
            width: width || '100%',
            height: height || '20px'
        }}
    />
);

// Problem card skeleton
export const ProblemCardSkeleton = () => (
    <div className="card" style={{ padding: '1.5rem' }}>
        <Skeleton width="70%" height="24px" className="mb-3" />
        <Skeleton width="100%" height="16px" className="mb-2" />
        <Skeleton width="85%" height="16px" className="mb-3" />
        <div style={{ display: 'flex', gap: '12px', marginTop: '1rem' }}>
            <Skeleton width="60px" height="24px" />
            <Skeleton width="80px" height="24px" />
            <Skeleton width="70px" height="24px" />
        </div>
    </div>
);

// Profile card skeleton
export const ProfileCardSkeleton = () => (
    <div className="card" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <Skeleton width="80px" height="80px" style={{ borderRadius: '50%' }} />
            <div style={{ flex: 1 }}>
                <Skeleton width="150px" height="24px" className="mb-2" />
                <Skeleton width="200px" height="16px" className="mb-2" />
                <Skeleton width="180px" height="16px" />
            </div>
        </div>
        <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '1rem',
            marginTop: '1.5rem'
        }}>
            <Skeleton height="80px" />
            <Skeleton height="80px" />
            <Skeleton height="80px" />
        </div>
    </div>
);

// Submission list skeleton
export const SubmissionListSkeleton = ({ count = 5 }) => (
    <>
        {Array.from({ length: count }).map((_, i) => (
            <div key={i} className="card" style={{ padding: '1rem', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ flex: 1 }}>
                        <Skeleton width="60%" height="18px" className="mb-2" />
                        <Skeleton width="40%" height="14px" />
                    </div>
                    <Skeleton width="80px" height="28px" />
                </div>
            </div>
        ))}
    </>
);

// Stats card skeleton
export const StatsCardSkeleton = () => (
    <div className="card" style={{ padding: '1.5rem' }}>
        <Skeleton width="48px" height="48px" className="mb-3" style={{ borderRadius: '12px' }} />
        <Skeleton width="80px" height="32px" className="mb-2" />
        <Skeleton width="120px" height="14px" />
    </div>
);
