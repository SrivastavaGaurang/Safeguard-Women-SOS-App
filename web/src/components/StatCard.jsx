import React from 'react';

export default function StatCard({ icon, label, value, danger = false }) {
    return (
        <div className={`stat-card ${danger && value > 0 ? 'border-sos border' : ''}`}>
            <span className="text-2xl">{icon}</span>
            <p className="text-gray-400 text-xs">{label}</p>
            <p className={`text-2xl font-bold ${danger && value > 0 ? 'text-sos' : 'text-white'}`}>{value}</p>
        </div>
    );
}
