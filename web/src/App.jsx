import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import Login from './pages/Login';
import GuardianDashboard from './pages/GuardianDashboard';
import RouteHistory from './pages/RouteHistory';
import AdminPanel from './pages/AdminPanel';
import NotFound from './pages/NotFound';

const ProtectedRoute = ({ children, adminOnly = false }) => {
    const { user, profile } = useAuth();
    if (!user) return <Navigate to="/login" replace />;
    if (adminOnly && profile?.role !== 'admin') return <Navigate to="/dashboard" replace />;
    return children;
};

const App = () => (
    <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<ProtectedRoute><GuardianDashboard /></ProtectedRoute>} />
        <Route path="/history/:userId" element={<ProtectedRoute><RouteHistory /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute adminOnly><AdminPanel /></ProtectedRoute>} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFound />} />
    </Routes>
);

export default App;
