import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Lock, Mail, AlertCircle } from 'lucide-react';
import './Login.css';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const { error: authError } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (authError) throw authError;

            navigate('/admin');
        } catch (err: any) {
            console.error('Login error:', err);
            setError('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-wrapper animate-fade-in">
            <div className="card login-card">
                <div className="card-header login-header">
                    <div className="icon-wrapper">
                        <Lock size={32} className="login-icon" />
                    </div>
                    <h2 className="login-title">تسجيل الدخول للمشرفين</h2>
                    <p className="login-subtitle">يرجى إدخال بيانات الاعتماد للوصول إلى لوحة التحكم</p>
                </div>

                <div className="card-body">
                    {error && (
                        <div className="alert-error mb-4">
                            <AlertCircle size={20} className="ml-2" />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="login-form">
                        <div className="form-group mb-4">
                            <label className="form-label" htmlFor="email">البريد الإلكتروني</label>
                            <div className="input-with-icon">
                                <Mail size={20} className="input-icon" />
                                <input
                                    type="email"
                                    id="email"
                                    className="form-input text-right-dir"
                                    placeholder="admin@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    dir="ltr"
                                />
                            </div>
                        </div>

                        <div className="form-group mb-6">
                            <label className="form-label" htmlFor="password">كلمة المرور</label>
                            <div className="input-with-icon">
                                <Lock size={20} className="input-icon" />
                                <input
                                    type="password"
                                    id="password"
                                    className="form-input text-right-dir"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    dir="ltr"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary submit-btn w-full"
                            disabled={loading}
                        >
                            {loading ? (
                                <>جاري التحقق... <div className="spinner"></div></>
                            ) : (
                                'تسجيل الدخول'
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
