import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onLogout }) {
    const { profile } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await onLogout();
        navigate('/login');
    };

    return (
        <nav className="border-b border-dark-border bg-dark-card sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <span className="text-2xl">🛡️</span>
                    <span className="font-bold text-white text-lg">SafeGuard</span>
                    <span className="text-gray-600 hidden md:block">|</span>
                    <span className="text-gray-400 text-sm hidden md:block">Women Safety SOS</span>
                </div>
                <div className="flex items-center gap-4">
                    <Link to="/dashboard" className="text-gray-300 hover:text-white text-sm transition-colors">Dashboard</Link>
                    {profile?.role === 'admin' && (
                        <Link to="/admin" className="text-gray-300 hover:text-white text-sm transition-colors">Admin</Link>
                    )}
                    <div className="flex items-center gap-2 pl-4 border-l border-dark-border">
                        <span className="text-sm text-gray-400 hidden sm:block">{profile?.name || 'Guardian'}</span>
                        <button onClick={handleLogout} className="btn-ghost text-sm py-1 px-3">Logout</button>
                    </div>
                </div>
            </div>
        </nav>
    );
}
