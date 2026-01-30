import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import HomePage from './pages/HomePage';
import StudentLogin from './pages/StudentLogin';
import TeacherLogin from './pages/TeacherLogin';
import PublicLogin from './pages/PublicLogin';
import ForgotPassword from './pages/ForgotPassword';
import StudentDashboard from './pages/StudentDashboard';
import ProfilePage from './pages/ProfilePage';
import StudentChatPage from './pages/StudentChatPage';
import TeacherDashboard from './pages/TeacherDashboard';
import ProblemsPage from './pages/ProblemsPage';
import TeacherProblemsPage from './pages/TeacherProblemsPage';
import ProblemDetailPage from './pages/ProblemDetailPage';
import ProgressPage from './pages/ProgressPage';
import LeaderboardPage from './pages/LeaderboardPage';
import TeacherChatInbox from './pages/TeacherChatInbox';
import { ToastProvider } from './components/ToastNotification';
import socketService from './services/socket';
import './index.css';
import './styles/toast.css';
import './styles/animations.css';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/" replace />;
  }
  return children;
};

function App() {
  useEffect(() => {
    // Connect Socket.IO when app loads if user is logged in
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    const userType = localStorage.getItem('userType');

    if (token && user && userType) {
      const userData = JSON.parse(user);
      socketService.connect(userData.id || userData._id, userType);
    }

    return () => {
      socketService.disconnect();
    };
  }, []);

  return (
    <ToastProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login/student" element={<StudentLogin />} />
          <Route path="/login/teacher" element={<TeacherLogin />} />
          <Route path="/login/public" element={<PublicLogin />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Protected Student Routes */}
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/problems"
            element={
              <ProtectedRoute>
                <ProblemsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/problem/:problemId"
            element={
              <ProtectedRoute>
                <ProblemDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/progress"
            element={
              <ProtectedRoute>
                <ProgressPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/leaderboard"
            element={
              <ProtectedRoute>
                <LeaderboardPage />
              </ProtectedRoute>
            }
          />

          {/* Protected Teacher Routes */}
          <Route
            path="/teacher/dashboard"
            element={
              <ProtectedRoute>
                <TeacherDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/problems"
            element={
              <ProtectedRoute>
                <TeacherProblemsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/chat"
            element={
              <ProtectedRoute>
                <TeacherChatInbox />
              </ProtectedRoute>
            }
          />

          {/* Catch all - redirect to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ToastProvider>
  );
}

export default App;
