import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react';
import { errorMessage, login } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import '@/components/admin/admin.css';

export default function AdminLogin() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const navigate = useNavigate();
    const { user, loading, setUser } = useAuth();

    useEffect(() => {
        document.documentElement.classList.add('admin-mode');
        document.title = 'Sign in · Silonka Admin';
        return () => document.documentElement.classList.remove('admin-mode');
    }, []);
    useEffect(() => { if (!loading && user?.isAdmin) navigate('/admin', { replace: true }); }, [loading, user, navigate]);

    const handleLogin = async (event: React.FormEvent) => {
        event.preventDefault();
        if (busy) return;
        setBusy(true); setError('');
        try {
            const userData = await login(email.trim(), password);
            if (userData.isAdmin) { setUser(userData); navigate('/admin'); }
            else setError('This account does not have admin access.');
        } catch (err) {
            setError(errorMessage(err, 'Sign in failed. Check your email and password.'));
        } finally { setBusy(false); }
    };

    return <div className="admin-workspace adm-login">
        <main className="adm-login-card">
            <div className="adm-login-brand"><img src="/logo.png" alt="" width={36} height={36} /><div><strong>Silonka</strong><span>Admin</span></div></div>
            <h1>Sign in</h1>
            <p className="adm-login-lead">Use your administrator account to manage the store.</p>
            {error && <div className="admin-alert error" role="alert"><AlertCircle size={16} /><p>{error}</p></div>}
            <form onSubmit={handleLogin} className="adm-login-form">
                <div className="admin-field"><label htmlFor="admin-email">Email</label>
                    <input id="admin-email" className="admin-input lg-touch" type="email" autoComplete="username" autoFocus required value={email} onChange={e => setEmail(e.target.value)} /></div>
                <div className="admin-field"><label htmlFor="admin-password">Password</label>
                    <div className="adm-password"><input id="admin-password" className="admin-input lg-touch" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} />
                        <button type="button" className="admin-icon-button ghost" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></div>
                <button type="submit" className="admin-button primary adm-login-submit" disabled={busy}>{busy && <Loader2 size={16} className="animate-spin" />}{busy ? 'Signing in…' : 'Sign in'}</button>
            </form>
        </main>
        <a href="/" className="adm-login-back"><ArrowLeft size={14} />Back to store</a>
    </div>;
}
