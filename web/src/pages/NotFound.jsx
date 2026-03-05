import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
    return (
        <div className="min-h-screen bg-dark flex flex-col items-center justify-center text-center p-8">
            <div className="text-7xl mb-4">🛡️</div>
            <h1 className="text-4xl font-extrabold text-white mb-2">404</h1>
            <p className="text-gray-400 mb-6">Page not found. Stay safe out there.</p>
            <Link to="/dashboard" className="btn-danger">← Go to Dashboard</Link>
        </div>
    );
}
