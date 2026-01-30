import { useState } from 'react';
import { submissionsAPI } from '../services/api';
import './SubmissionForm.css';

function SubmissionForm() {
    const [formData, setFormData] = useState({
        email: '',
        problemTitle: '',
        language: '',
        status: 'Accepted',
    });
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            const response = await submissionsAPI.submit(formData);
            setMessage(response.data.message || 'Submission recorded successfully! ✅');
            setFormData({
                email: '',
                problemTitle: '',
                language: '',
                status: 'Accepted',
            });
        } catch (error) {
            setMessage(error.response?.data?.message || 'Submission failed ❌');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="submission-form-container">
            <h2>📝 Submit Solution</h2>
            <form onSubmit={handleSubmit} className="submission-form">
                <input
                    type="email"
                    name="email"
                    placeholder="Your Email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                />
                <input
                    type="text"
                    name="problemTitle"
                    placeholder="Problem Title"
                    value={formData.problemTitle}
                    onChange={handleChange}
                    required
                />
                <input
                    type="text"
                    name="language"
                    placeholder="Programming Language"
                    value={formData.language}
                    onChange={handleChange}
                    required
                />
                <select name="status" value={formData.status} onChange={handleChange}>
                    <option value="Accepted">✅ Accepted</option>
                    <option value="Wrong Answer">❌ Wrong Answer</option>
                    <option value="Time Limit Exceeded">⏰ Time Limit Exceeded</option>
                    <option value="Runtime Error">🐛 Runtime Error</option>
                    <option value="Compilation Error">⚠️ Compilation Error</option>
                </select>
                <button type="submit" disabled={loading} className="btn-primary">
                    {loading ? 'Submitting...' : 'Submit Solution'}
                </button>
            </form>
            {message && <p className={`message ${message.includes('✅') ? 'success' : 'error'}`}>{message}</p>}
        </div>
    );
}

export default SubmissionForm;
