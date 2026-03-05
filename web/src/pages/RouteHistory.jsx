import React from 'react';
import { Link } from 'react-router-dom';

export default function RouteHistory() {
    return (
        <div className="min-h-screen bg-dark flex flex-col items-center justify-center p-8">
            <h1 className="text-2xl font-bold text-white mb-2">📍 Route History</h1>
            <p className="text-gray-400 mb-6">Historical location trail for the tracked user.</p>
            <div className="card w-full max-w-2xl">
                <p className="text-gray-500 text-sm">Select a user from the Guardian Dashboard to view their route history here. The map will render their saved coordinates from Firestore in chronological order.</p>
            </div>
            <Link to="/dashboard" className="mt-6 btn-ghost">← Back to Dashboard</Link>
        </div>
    );
}
