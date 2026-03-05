import React, { useState } from 'react';
import { signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '../firebase';
import { useNavigate } from 'react-router-dom';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true); setError('');
        try {
            await signInWithEmailAndPassword(auth, email, password);
            navigate('/dashboard');
        } catch (err) {
            setError('Invalid credentials. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogle = async () => {
        try {
            await signInWithPopup(auth, new GoogleAuthProvider());
            navigate('/dashboard');
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'linear-gradient(135deg, #0D0D0D 0%, #1a0000 100%)' }}>
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8 animate-fade-in">
                    <div className="text-6xl mb-3">🛡️</div>
                    <h1 className="text-3xl font-extrabold text-white">SafeGuard</h1>
                    <p className="text-gray-400 mt-1">Women Safety SOS — Guardian Portal</p>
                </div>

                <div className="card animate-fade-in">
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="label">Email Address</label>
                            <input type="email" className="input" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
                        </div>
                        <div>
                            <label className="label">Password</label>
                            <input type="password" className="input" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
                        </div>
                        {error && <p className="text-red-400 text-sm">{error}</p>}
                        <button type="submit" disabled={loading} className="btn-danger w-full text-center mt-2 disabled:opacity-60">
                            {loading ? 'Signing in...' : 'Sign In'}
                        </button>
                    </form>

                    <div className="relative my-5">
                        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-dark-border" /></div>
                        <div className="relative text-center"><span className="bg-dark-card px-3 text-gray-500 text-sm">OR</span></div>
                    </div>

                    <button onClick={handleGoogle} className="btn-ghost w-full text-center flex items-center justify-center gap-2">
                        <span>🔍</span> Continue with Google
                    </button>
                </div>
            </div>
        </div>
    );
}
