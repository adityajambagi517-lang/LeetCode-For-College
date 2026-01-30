import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import socketService from '../services/socket';

export default function TeacherDashboard() {
    const navigate = useNavigate();
    const [teacher, setTeacher] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('students');

    // Students state
    const [selectedSemester, setSelectedSemester] = useState('');
    const [selectedSection, setSelectedSection] = useState('');
    const [students, setStudents] = useState([]);
    const [loadingStudents, setLoadingStudents] = useState(false);
    const [studentsError, setStudentsError] = useState('');

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) {
            setTeacher(JSON.parse(userData));
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        // Connect to socket for real-time chat
        const teacherId = teacher?.id;
        if (teacherId) {
            socketService.connect(teacherId, 'teacher');
        }

        return () => {
            socketService.disconnect();
        };
    }, [teacher]);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    const loadStudents = async () => {
        if (!selectedSemester || !selectedSection) {
            setStudentsError('Please select both semester and section');
            return;
        }

        setLoadingStudents(true);
        setStudentsError('');

        try {
            const response = await api.get(`/teachers/students/${selectedSemester}/${selectedSection}`);
            setStudents(response.data.students || []);

            if (response.data.students.length === 0) {
                setStudentsError('No students found in this section');
            }
        } catch (err) {
            setStudentsError(err.response?.data?.error || 'Failed to load students');
            setStudents([]);
        } finally {
            setLoadingStudents(false);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center" style={{ minHeight: '100vh' }}>
            <div className="spinner"></div>
        </div>
    );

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
                    👨‍🏫 Teacher Portal
                </h1>
                <div className="flex items-center gap-3">
                    <div style={{ textAlign: 'right', marginRight: '1rem' }}>
                        <div style={{ fontWeight: '600' }}>{teacher?.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {teacher?.department || teacher?.college || 'Teacher'}
                        </div>
                    </div>
                    <button onClick={handleLogout} className="btn btn-secondary">
                        Logout
                    </button>
                </div>
            </nav>

            <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
                {/* Welcome Section */}
                <div className="card" style={{ marginBottom: '2rem', padding: '2rem' }}>
                    <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
                        Welcome, {teacher?.name?.split(' ')[0]}! 👋
                    </h2>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        {teacher?.college || 'Manage your students and monitor their progress'}
                    </p>
                </div>

                {/* Tab Navigation */}
                <div style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <button
                        className={`btn ${activeTab === 'students' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setActiveTab('students')}
                    >
                        👥 Students
                    </button>
                    <button
                        className="btn btn-primary"
                        onClick={() => navigate('/teacher/problems')}
                    >
                        📚 View All Problems
                    </button>
                    <button
                        className={`btn ${activeTab === 'classes' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setActiveTab('classes')}
                    >
                        📚 My Classes
                    </button>
                    <button
                        className={`btn ${activeTab === 'help' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setActiveTab('help')}
                    >
                        ❓ Help Requests
                    </button>
                </div>

                {/* Students Tab */}
                {activeTab === 'students' && (
                    <div>
                        {/* Filter Section */}
                        <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
                            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>View Students by Section</h3>

                            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'end' }}>
                                <div style={{ flex: '1', minWidth: '200px' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                                        Semester
                                    </label>
                                    <select
                                        className="input"
                                        value={selectedSemester}
                                        onChange={(e) => setSelectedSemester(e.target.value)}
                                    >
                                        <option value="">Select Semester</option>
                                        {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                                            <option key={sem} value={sem}>Semester {sem}</option>
                                        ))}
                                    </select>
                                </div>

                                <div style={{ flex: '1', minWidth: '200px' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                                        Section
                                    </label>
                                    <select
                                        className="input"
                                        value={selectedSection}
                                        onChange={(e) => setSelectedSection(e.target.value)}
                                    >
                                        <option value="">Select Section</option>
                                        {['A', 'B', 'C', 'D', 'E'].map(sec => (
                                            <option key={sec} value={sec}>Section {sec}</option>
                                        ))}
                                    </select>
                                </div>

                                <button
                                    onClick={loadStudents}
                                    className="btn btn-primary"
                                    disabled={loadingStudents || !selectedSemester || !selectedSection}
                                >
                                    {loadingStudents ? 'Loading...' : 'Load Students'}
                                </button>
                            </div>

                            {studentsError && (
                                <div style={{
                                    marginTop: '1rem',
                                    padding: '1rem',
                                    background: 'rgba(239, 68, 68, 0.1)',
                                    border: '1px solid var(--error)',
                                    borderRadius: 'var(--radius-md)',
                                    color: 'var(--error)'
                                }}>
                                    {studentsError}
                                </div>
                            )}
                        </div>

                        {/* Students List */}
                        {students.length > 0 && (
                            <div className="card" style={{ padding: '2rem' }}>
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: '1.5rem'
                                }}>
                                    <h3 style={{ fontSize: '1.25rem' }}>
                                        Students - Semester {selectedSemester}, Section {selectedSection}
                                    </h3>
                                    <span className="badge badge-primary">
                                        {students.length} Students
                                    </span>
                                </div>

                                <div style={{ overflowX: 'auto' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <thead>
                                            <tr style={{ borderBottom: '2px solid var(--border)' }}>
                                                <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-secondary)' }}>Name</th>
                                                <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-secondary)' }}>Email</th>
                                                <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-secondary)' }}>Student ID</th>
                                                <th style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Problems Solved</th>
                                                <th style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Earnings</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {students.map((student, idx) => (
                                                <tr
                                                    key={student.id}
                                                    style={{
                                                        borderBottom: '1px solid var(--border)',
                                                        transition: 'background var(--transition-fast)'
                                                    }}
                                                    onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-tertiary)'}
                                                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                                >
                                                    <td style={{ padding: '1rem' }}>
                                                        <div style={{ fontWeight: '600' }}>{student.name}</div>
                                                    </td>
                                                    <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                                                        {student.email}
                                                    </td>
                                                    <td style={{ padding: '1rem' }}>
                                                        <span className="badge badge-primary">
                                                            {student.studentId || 'N/A'}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>
                                                        {student.problemsSolved || 0}
                                                    </td>
                                                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                                                        <span style={{ color: 'var(--success)', fontWeight: '600' }}>
                                                            ₹{student.totalEarned || 0}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Classes Tab */}
                {activeTab === 'classes' && (
                    <div className="card" style={{ padding: '2rem' }}>
                        <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>My Classes</h3>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                            Configure the semesters and sections you teach
                        </p>

                        {teacher?.semesters && teacher.semesters.length > 0 ? (
                            <div>
                                {teacher.semesters.map((sem, idx) => (
                                    <div key={idx} className="card" style={{ padding: '1rem', marginBottom: '0.5rem', background: 'var(--bg-tertiary)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div>
                                                <strong>Semester {sem.semester} - Section {sem.section}</strong>
                                                <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                                    {sem.subject} {sem.courseCode && `(${sem.courseCode})`}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div style={{ textAlign: 'center', padding: '2rem' }}>
                                <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                                    No classes configured yet
                                </p>
                                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                    Contact admin to setup your classes
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {/* Help Requests Tab */}
                {activeTab === 'help' && (
                    <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💬</div>
                        <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Student Help Requests</h3>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                            View and respond to students who need help with coding problems.
                        </p>
                        <button
                            onClick={() => navigate('/teacher/chat')}
                            className="btn btn-primary"
                            style={{ padding: '0.75rem 2rem' }}
                        >
                            Open Help Inbox
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
