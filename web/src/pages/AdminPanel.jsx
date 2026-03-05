import React, { useEffect, useState } from 'react';
import { collection, getDocs, orderBy, query, limit } from 'firebase/firestore';
import { db } from '../firebase';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminPanel() {
    const { logout } = useAuth();
    const [users, setUsers] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            const [usersSnap, alertsSnap] = await Promise.all([
                getDocs(query(collection(db, 'users'), limit(50))),
                getDocs(query(collection(db, 'sos_alerts'), orderBy('timestamp', 'desc'), limit(20))),
            ]);
            setUsers(usersSnap.docs.map(d => d.data()));
            setAlerts(alertsSnap.docs.map(d => ({ id: d.id, ...d.data() })));
            setLoading(false);
        };
        loadData();
    }, []);

    const analytics = {
        total: users.length,
        active: alerts.filter(a => a.status === 'active').length,
        resolved: alerts.filter(a => a.status === 'resolved').length,
        totalAlerts: alerts.length,
    };

    const chartData = [
        { name: 'Total Users', value: analytics.total },
        { name: 'Total Alerts', value: analytics.totalAlerts },
        { name: 'Active', value: analytics.active },
        { name: 'Resolved', value: analytics.resolved },
    ];

    return (
        <div className="min-h-screen bg-dark">
            <Navbar onLogout={logout} />
            <div className="max-w-7xl mx-auto px-4 py-6">
                <h1 className="text-2xl font-bold text-white mb-6">📊 Admin Panel</h1>

                {/* Summary Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    {[
                        { label: 'Total Users', value: analytics.total, icon: '👥' },
                        { label: 'Total Alerts', value: analytics.totalAlerts, icon: '🚨' },
                        { label: 'Active Alerts', value: analytics.active, icon: '🔴', danger: true },
                        { label: 'Resolved', value: analytics.resolved, icon: '✅' },
                    ].map(s => (
                        <div key={s.label} className={`stat-card ${s.danger && s.value > 0 ? 'border border-sos' : ''}`}>
                            <span className="text-2xl">{s.icon}</span>
                            <p className="text-gray-400 text-xs">{s.label}</p>
                            <p className={`text-2xl font-bold ${s.danger && s.value > 0 ? 'text-sos' : 'text-white'}`}>{s.value}</p>
                        </div>
                    ))}
                </div>

                {/* Analytics Bar Chart */}
                <div className="card mb-8">
                    <h2 className="text-lg font-semibold mb-4 text-white">Emergency Statistics</h2>
                    <ResponsiveContainer width="100%" height={240}>
                        <BarChart data={chartData} barSize={40}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" />
                            <XAxis dataKey="name" tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                            <YAxis tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                            <Tooltip contentStyle={{ background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: '8px', color: '#fff' }} />
                            <Bar dataKey="value" fill="#D32F2F" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Users Table */}
                <div className="card mb-8">
                    <h2 className="text-lg font-semibold mb-4 text-white">Registered Users</h2>
                    {loading ? <p className="text-gray-500">Loading…</p> : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-dark-border text-gray-400">
                                        <th className="text-left pb-3">Name</th>
                                        <th className="text-left pb-3">Email</th>
                                        <th className="text-left pb-3">Phone</th>
                                        <th className="text-left pb-3">Role</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map(u => (
                                        <tr key={u.userId} className="border-b border-dark-border hover:bg-dark-border/30 transition-colors">
                                            <td className="py-3 text-white">{u.name}</td>
                                            <td className="py-3 text-gray-300">{u.email}</td>
                                            <td className="py-3 text-gray-300">{u.phone || '—'}</td>
                                            <td className="py-3">
                                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.role === 'admin' ? 'bg-red-900 text-red-200' : 'bg-gray-800 text-gray-300'}`}>
                                                    {u.role}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Recent Alerts Table */}
                <div className="card">
                    <h2 className="text-lg font-semibold mb-4 text-white">Recent SOS Alerts</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-dark-border text-gray-400">
                                    <th className="text-left pb-3">Alert ID</th>
                                    <th className="text-left pb-3">User</th>
                                    <th className="text-left pb-3">Status</th>
                                    <th className="text-left pb-3">Address</th>
                                </tr>
                            </thead>
                            <tbody>
                                {alerts.map(a => (
                                    <tr key={a.id} className="border-b border-dark-border hover:bg-dark-border/30 transition-colors">
                                        <td className="py-3 text-gray-300 text-xs font-mono">{a.alertId?.slice(0, 12)}…</td>
                                        <td className="py-3 text-gray-300 text-xs">{a.userId?.slice(0, 10)}…</td>
                                        <td className="py-3">
                                            <span className={a.status === 'active' ? 'badge-active' : 'badge-resolved'}>
                                                {a.status}
                                            </span>
                                        </td>
                                        <td className="py-3 text-gray-400 text-xs">{a.address || '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
