import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function ProblemsPage() {
    const navigate = useNavigate();
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [selectedDifficulty, setSelectedDifficulty] = useState('All');
    const [problems, setProblems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);

    const categories = ['All', 'DSA', 'Python', 'C', 'Java', 'JavaScript', 'HTML'];
    const difficulties = ['All', 'Easy', 'Medium', 'Hard'];

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) {
            setUser(JSON.parse(userData));
        }
        fetchProblems();
    }, [selectedCategory, selectedDifficulty]);

    const fetchProblems = async () => {
        setLoading(true);
        try {
            let url = '/problems';
            const params = new URLSearchParams();
            if (selectedCategory !== 'All') params.append('category', selectedCategory);
            if (selectedDifficulty !== 'All') params.append('difficulty', selectedDifficulty);

            if (params.toString()) url += `?${params.toString()}`;

            const response = await api.get(url);
            setProblems(response.data.problems || []);
        } catch (error) {
            console.error('Error fetching problems:', error);
            setProblems([]);
        } finally {
            setLoading(false);
        }
    };

    const getDifficultyColor = (difficulty) => {
        switch (difficulty) {
            case 'Easy': return 'var(--success)';
            case 'Medium': return 'var(--accent)';
            case 'Hard': return 'var(--error)';
            default: return 'var(--text-primary)';
        }
    };

    const getCategoryIcon = (category) => {
        const icons = {
            'DSA': '📊',
            'Python': '🐍',
            'C': '⚙️',
            'Java': '☕',
            'JavaScript': '🟨',
            'HTML': '🌐'
        };
        return icons[category] || '💻';
    };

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
                    🚀 CodeReward
                </h1>
                <div className="flex items-center gap-3">
                    <button onClick={() => navigate('/student/dashboard')} className="btn btn-secondary">
                        ← Dashboard
                    </button>
                </div>
            </nav>

            <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
                {/* Header */}
                <div style={{ marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
                        Solve Problems & Earn Rewards 💰
                    </h2>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        Choose a category and start solving problems to earn money!
                    </p>
                </div>

                {/* Category Filters */}
                <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                    <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                        Filter by Category
                    </h3>
                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                        {categories.map(category => (
                            <button
                                key={category}
                                onClick={() => setSelectedCategory(category)}
                                className={`btn ${selectedCategory === category ? 'btn-primary' : 'btn-secondary'}`}
                                style={{ padding: '0.5rem 1rem' }}
                            >
                                {category !== 'All' && getCategoryIcon(category)} {category}
                            </button>
                        ))}
                    </div>

                    <h3 style={{ fontSize: '1rem', marginTop: '1.5rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                        Filter by Difficulty
                    </h3>
                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                        {difficulties.map(difficulty => (
                            <button
                                key={difficulty}
                                onClick={() => setSelectedDifficulty(difficulty)}
                                className={`btn ${selectedDifficulty === difficulty ? 'btn-primary' : 'btn-secondary'}`}
                                style={{ padding: '0.5rem 1rem' }}
                            >
                                {difficulty}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Problems List */}
                {loading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
                        <div className="spinner"></div>
                    </div>
                ) : problems.length === 0 ? (
                    <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
                        <h3 style={{ marginBottom: '0.5rem' }}>No Problems Found</h3>
                        <p style={{ color: 'var(--text-muted)' }}>
                            Try selecting a different category or difficulty level
                        </p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {problems.map((problem, idx) => (
                            <div
                                key={problem._id || idx}
                                className="card"
                                style={{
                                    padding: '1.5rem',
                                    cursor: 'pointer',
                                    transition: 'all var(--transition-normal)'
                                }}
                                onClick={() => navigate(`/student/problem/${problem._id}`)}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateX(4px)';
                                    e.currentTarget.style.borderColor = 'var(--primary)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateX(0)';
                                    e.currentTarget.style.borderColor = 'var(--border)';
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                                            <span style={{ fontSize: '1.5rem' }}>{getCategoryIcon(problem.category)}</span>
                                            <h3 style={{ fontSize: '1.25rem', margin: 0 }}>{problem.title}</h3>
                                        </div>
                                        <p style={{ color: 'var(--text-secondary)', marginBottom: '0.75rem', lineHeight: '1.5' }}>
                                            {problem.description?.substring(0, 150)}{problem.description?.length > 150 ? '...' : ''}
                                        </p>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-end' }}>
                                        <span
                                            className={`badge badge-${problem.difficulty.toLowerCase()}`}
                                            style={{ fontSize: '0.75rem' }}
                                        >
                                            {problem.difficulty}
                                        </span>
                                        <span style={{ color: 'var(--success)', fontWeight: '600', fontSize: '1.125rem' }}>
                                            ₹{problem.reward || (problem.difficulty === 'Easy' ? 10 : problem.difficulty === 'Medium' ? 25 : 50)}
                                        </span>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                    <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>
                                        {problem.category}
                                    </span>
                                    {problem.topic && (
                                        <span className="badge" style={{
                                            background: 'var(--bg-tertiary)',
                                            color: 'var(--text-secondary)',
                                            fontSize: '0.7rem',
                                            border: '1px solid var(--border)'
                                        }}>
                                            {problem.topic}
                                        </span>
                                    )}
                                    {problem.solveCount > 0 && (
                                        <span className="badge" style={{
                                            background: 'var(--bg-tertiary)',
                                            color: 'var(--text-muted)',
                                            fontSize: '0.7rem',
                                            border: '1px solid var(--border)'
                                        }}>
                                            ✓ {problem.solveCount} solved
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Stats Footer */}
                {!loading && problems.length > 0 && (
                    <div style={{
                        marginTop: '2rem',
                        padding: '1rem',
                        textAlign: 'center',
                        color: 'var(--text-muted)',
                        fontSize: '0.875rem'
                    }}>
                        Showing {problems.length} problem{problems.length !== 1 ? 's' : ''}
                        {selectedCategory !== 'All' && ` in ${selectedCategory}`}
                        {selectedDifficulty !== 'All' && ` (${selectedDifficulty})`}
                    </div>
                )}
            </div>
        </div>
    );
}
