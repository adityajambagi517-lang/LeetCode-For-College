import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function TeacherProblemsPage() {
    const navigate = useNavigate();
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [selectedDifficulty, setSelectedDifficulty] = useState('All');
    const [problems, setProblems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedProblem, setExpandedProblem] = useState(null);

    const categories = ['All', 'DSA', 'Python', 'C', 'Java', 'JavaScript', 'HTML'];
    const difficulties = ['All', 'Easy', 'Medium', 'Hard'];

    useEffect(() => {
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

    const toggleProblem = (problemId) => {
        setExpandedProblem(expandedProblem === problemId ? null : problemId);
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
                    👨‍🏫 Teacher Portal - Problems & Solutions
                </h1>
                <div className="flex items-center gap-3">
                    <button onClick={() => navigate('/teacher/dashboard')} className="btn btn-secondary">
                        ← Dashboard
                    </button>
                </div>
            </nav>

            <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
                {/* Header */}
                <div style={{ marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
                        Problem Bank with Solutions 📚
                    </h2>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        View all problems with complete solutions and test cases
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
                            Run the seed script to populate problems: <code>node seedProblems.js</code>
                        </p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {problems.map((problem, idx) => (
                            <div
                                key={problem._id || idx}
                                className="card"
                                style={{ padding: '1.5rem' }}
                            >
                                {/* Problem Header */}
                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'start',
                                        marginBottom: '1rem',
                                        cursor: 'pointer'
                                    }}
                                    onClick={() => toggleProblem(problem._id)}
                                >
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                                            <span style={{ fontSize: '1.5rem' }}>{getCategoryIcon(problem.category)}</span>
                                            <h3 style={{ fontSize: '1.25rem', margin: 0 }}>{problem.title}</h3>
                                            <span style={{ fontSize: '1.25rem' }}>
                                                {expandedProblem === problem._id ? '▼' : '▶'}
                                            </span>
                                        </div>
                                        <p style={{ color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                                            {problem.description?.substring(0, 150)}{problem.description?.length > 150 ? '...' : ''}
                                        </p>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-end' }}>
                                        <span className={`badge badge-${problem.difficulty.toLowerCase()}`}>
                                            {problem.difficulty}
                                        </span>
                                        <span style={{ color: 'var(--success)', fontWeight: '600' }}>
                                            ₹{problem.reward || 10}
                                        </span>
                                    </div>
                                </div>

                                {/* Tags */}
                                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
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
                                </div>

                                {/* Expanded Content */}
                                {expandedProblem === problem._id && (
                                    <div style={{
                                        marginTop: '1.5rem',
                                        paddingTop: '1.5rem',
                                        borderTop: '1px solid var(--border)'
                                    }}>
                                        {/* Full Description */}
                                        <div style={{ marginBottom: '1.5rem' }}>
                                            <h4 style={{ fontSize: '1rem', marginBottom: '0.75rem', color: 'var(--text-primary)' }}>
                                                📝 Description
                                            </h4>
                                            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                                                {problem.description}
                                            </p>
                                        </div>

                                        {/* Hints */}
                                        {problem.hints && problem.hints.length > 0 && (
                                            <div style={{ marginBottom: '1.5rem' }}>
                                                <h4 style={{ fontSize: '1rem', marginBottom: '0.75rem', color: 'var(--text-primary)' }}>
                                                    💡 Hints
                                                </h4>
                                                <ul style={{ paddingLeft: '1.5rem', color: 'var(--text-secondary)' }}>
                                                    {problem.hints.map((hint, i) => (
                                                        <li key={i} style={{ marginBottom: '0.5rem' }}>{hint}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        {/* Test Cases */}
                                        {problem.testCases && problem.testCases.length > 0 && (
                                            <div style={{ marginBottom: '1.5rem' }}>
                                                <h4 style={{ fontSize: '1rem', marginBottom: '0.75rem', color: 'var(--text-primary)' }}>
                                                    🧪 Test Cases
                                                </h4>
                                                {problem.testCases.map((tc, i) => (
                                                    <div key={i} style={{
                                                        background: 'var(--bg-tertiary)',
                                                        padding: '1rem',
                                                        borderRadius: 'var(--radius-md)',
                                                        marginBottom: '0.5rem'
                                                    }}>
                                                        <div style={{ marginBottom: '0.5rem' }}>
                                                            <strong style={{ color: 'var(--text-secondary)' }}>Input:</strong>
                                                            <code style={{ marginLeft: '0.5rem', color: 'var(--primary-light)' }}>
                                                                {tc.input}
                                                            </code>
                                                        </div>
                                                        <div>
                                                            <strong style={{ color: 'var(--text-secondary)' }}>Output:</strong>
                                                            <code style={{ marginLeft: '0.5rem', color: 'var(--success)' }}>
                                                                {tc.output}
                                                            </code>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* Solution (Teachers Only) */}
                                        {problem.solution && (
                                            <div style={{
                                                background: 'rgba(99, 102, 241, 0.1)',
                                                padding: '1.5rem',
                                                borderRadius: 'var(--radius-md)',
                                                border: '1px solid var(--primary)'
                                            }}>
                                                <h4 style={{ fontSize: '1rem', marginBottom: '0.75rem', color: 'var(--primary-light)' }}>
                                                    ✅ Solution (Teacher View Only)
                                                </h4>
                                                <pre style={{
                                                    background: 'var(--bg-primary)',
                                                    padding: '1rem',
                                                    borderRadius: 'var(--radius-md)',
                                                    overflow: 'auto',
                                                    color: 'var(--text-primary)',
                                                    fontSize: '0.875rem',
                                                    lineHeight: '1.5'
                                                }}>
                                                    <code>{problem.solution}</code>
                                                </pre>
                                            </div>
                                        )}
                                    </div>
                                )}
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
