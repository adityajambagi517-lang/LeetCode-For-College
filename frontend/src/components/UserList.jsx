import { useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import './UserList.css';

function UserList() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);

    const loadUsers = async () => {
        setLoading(true);
        try {
            const response = await authAPI.getUsers();
            setUsers(response.data);
        } catch (error) {
            console.error('Error loading users:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    return (
        <div className="user-list-container">
            <h2>👥 Registered Users</h2>
            <button onClick={loadUsers} className="btn-secondary" disabled={loading}>
                {loading ? 'Loading...' : '🔄 Refresh Users'}
            </button>
            {users.length === 0 ? (
                <p className="empty-message">No users registered yet.</p>
            ) : (
                <div className="user-grid">
                    {users.map((user, index) => (
                        <div key={index} className="user-card">
                            <h3>{user.name}</h3>
                            <p className="user-email">📧 {user.email}</p>
                            <div className="user-stats">
                                <span className="stat">
                                    <strong>Problems Solved:</strong> {user.problemsSolved}
                                </span>
                                <span className="stat">
                                    <strong>Role:</strong> {user.role}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default UserList;
