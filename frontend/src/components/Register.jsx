import { useState } from 'react';
import { authAPI } from '../services/api';
import './Register.css';

function Register() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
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
            const response = await authAPI.register(formData);
            setMessage(response.data.message || 'User registered successfully! ✅');
            setFormData({ name: '', email: '', password: '' });
        } catch (error) {
            setMessage(error.response?.data?.message || 'Registration failed ❌');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-container">
            <h2>👤 Register User</h2>
            <form onSubmit={handleSubmit} className="register-form">
                <div className="form-group">
                    <input
                        type="text"
                        name="name"
                        placeholder="Full Name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="form-group">
                    <input
                        type="email"
                        name="email"
                        placeholder="Email Address"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="form-group">
                    <input
                        type="password"
                        name="password"
                        placeholder="Password (min 6 characters)"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        minLength={6}
                    />
                </div>
                <button type="submit" disabled={loading} className="btn-primary">
                    {loading ? 'Registering...' : 'Register'}
                </button>
            </form>
            {message && <p className={`message ${message.includes('✅') ? 'success' : 'error'}`}>{message}</p>}
        </div>
    );
}

export default Register;
