import React, { useEffect, useRef, useState } from 'react';
import { ref, onValue } from 'firebase/database';
import { collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { rtdb, db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import StatCard from '../components/StatCard';
import AlertCard from '../components/AlertCard';
import SOSMap from '../components/SOSMap';

export default function GuardianDashboard() {
    const { user, logout } = useAuth();
    const [activeAlerts, setActiveAlerts] = useState([]);
    const [liveLocation, setLiveLocation] = useState(null);
    const [trackedUserId, setTrackedUserId] = useState(null);
    const [stats, setStats] = useState({ total: 0, active: 0, resolved: 0 });

    // Subscribe to SOS alerts for contacts in real-time via Firestore
    useEffect(() => {
        if (!user) return;
        const q = query(
            collection(db, 'sos_alerts'),
            where('status', '==', 'active'),
            orderBy('timestamp', 'desc'),
            limit(10)
        );
        const unsub = onSnapshot(q, (snap) => {
            const alerts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            setActiveAlerts(alerts);
            setStats(prev => ({ ...prev, active: alerts.length }));
            // Auto-track first active alert
            if (alerts.length > 0 && !trackedUserId) setTrackedUserId(alerts[0].userId);
        });
        return unsub;
    }, [user]);

    // Subscribe to live location from RTDB when tracking a user
    useEffect(() => {
        if (!trackedUserId) return;
        const locationRef = ref(rtdb, `live_tracking/${trackedUserId}`);
        const unsub = onValue(locationRef, (snap) => {
            const data = snap.val();
            if (data) setLiveLocation(data);
        });
        return () => unsub();
    }, [trackedUserId]);

    return (
        <div className="min-h-screen bg-dark">
            <Navbar onLogout={logout} />
            <div className="max-w-7xl mx-auto px-4 py-6">
                {/* Stats Row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <StatCard icon="🚨" label="Active SOS" value={stats.active} danger />
                    <StatCard icon="✅" label="Resolved" value={stats.resolved} />
                    <StatCard icon="📍" label="Live Tracking" value={trackedUserId ? 'ON' : 'OFF'} />
                    <StatCard icon="👥" label="Contacts" value="—" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Live Map — takes 2/3 width */}
                    <div className="lg:col-span-2">
                        <div className="card h-[480px]">
                            <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-sos animate-pulse inline-block" />
                                Live Location
                            </h2>
                            <SOSMap location={liveLocation} />
                        </div>
                    </div>

                    {/* Active Alerts Panel */}
                    <div className="card overflow-y-auto max-h-[480px]">
                        <h2 className="text-lg font-semibold mb-3">🚨 Active Alerts</h2>
                        {activeAlerts.length === 0 && (
                            <p className="text-gray-500 text-sm">No active alerts. All safe! 🟢</p>
                        )}
                        {activeAlerts.map(alert => (
                            <AlertCard
                                key={alert.id}
                                alert={alert}
                                onTrack={() => setTrackedUserId(alert.userId)}
                                isTracking={trackedUserId === alert.userId}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
