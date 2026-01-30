import { useState, useEffect } from 'react';
import { problemsAPI } from '../services/api';
import './ProblemList.css';

function ProblemList() {
    const [problems, setProblems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showAddForm, setShowAddForm] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        difficulty: 'Easy',
        language: 'JavaScript',
        points: 10,
        topic: 'General',
    });

    const loadProblems = async () => {
        setLoading(true);
        try {
            const response = await problemsAPI.getAll();
            setProblems(response.data);
        } catch (error) {
            console.error('Error loading problems:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProblems();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await problemsAPI.add(formData);
            setFormData({
                title: '',
                description: '',
                difficulty: 'Easy',
                language: 'JavaScript',
                points: 10,
                topic: 'General',
            });
            setShowAddForm(false);
            loadProblems();
        } catch (error) {
            console.error('Error adding problem:', error);
        }
    };

    return (
        <div className="problem-list-container">
            <h2>💻 Coding Problems</h2>
            <div className="problem-actions">
                <button onClick={loadProblems} className="btn-secondary" disabled={loading}>
                    {loading ? 'Loading...' : '🔄 Refresh'}
                </button>
                <button onClick={() => setShowAddForm(!showAddForm)} className="btn-primary">
                    {showAddForm ? '❌ Cancel' : '➕ Add Problem'}
                </button>
            </div>

            {showAddForm && (
                <form onSubmit={handleSubmit} className="add-problem-form">
                    <input
                        type="text"
                        name="title"
                        placeholder="Problem Title"
                        value={formData.title}
                        onChange={handleChange}
                        required
                    />
                    <textarea
                        name="description"
                        placeholder="Problem Description"
                        value={formData.description}
                        onChange={handleChange}
                        required
                        rows={4}
                    />
                    <select name="difficulty" value={formData.difficulty} onChange={handleChange}>
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                    </select>
                    <input
                        type="text"
                        name="language"
                        placeholder="Language (e.g., JavaScript, Python)"
                        value={formData.language}
                        onChange={handleChange}
                        required
                    />
                    <input
                        type="number"
                        name="points"
                        placeholder="Points"
                        value={formData.points}
                        onChange={handleChange}
                        min="0"
                    />
                    <input
                        type="text"
                        name="topic"
                        placeholder="Topic (e.g., Arrays, Strings)"
                        value={formData.topic}
                        onChange={handleChange}
                    />
                    <button type="submit" className="btn-success">Add Problem</button>
                </form>
            )}

            {problems.length === 0 ? (
                <p className="empty-message">No problems available yet.</p>
            ) : (
                <div className="problems-grid">
                    {problems.map((problem, index) => (
                        <div key={index} className="problem-card">
                            <h3>{problem.title}</h3>
                            <p className="problem-description">{problem.description}</p>
                            <div className="problem-meta">
                                <span className={`difficulty ${problem.difficulty.toLowerCase()}`}>
                                    {problem.difficulty}
                                </span>
                                <span className="language">{problem.language}</span>
                                <span className="points">🏆 {problem.points} pts</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default ProblemList;
