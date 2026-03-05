import React from 'react';

export default function AlertCard({ alert, onTrack, isTracking }) {
    const ts = alert.timestamp?.toDate?.() || new Date();
    return (
        <div className={`border rounded-xl p-4 mb-3 transition-all duration-200 ${isTracking ? 'border-sos bg-sos/10' : 'border-dark-border hover:border-gray-600'}`}>
            <div className="flex items-start justify-between">
                <div>
                    <span className="badge-active">🚨 ACTIVE</span>
                    <p className="text-white font-medium mt-1 text-sm">User: {alert.userId?.slice(0, 8)}…</p>
                    <p className="text-gray-500 text-xs">{ts.toLocaleString()}</p>
                    {alert.address && <p className="text-gray-400 text-xs mt-1">📍 {alert.address}</p>}
                </div>
                <button
                    onClick={onTrack}
                    className={`text-xs py-1 px-3 rounded-lg font-medium transition-all ${isTracking ? 'bg-sos text-white' : 'btn-ghost'}`}
                >
                    {isTracking ? '● Tracking' : 'Track'}
                </button>
            </div>
        </div>
    );
}
