import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Crown, Eye, EyeOff, LogIn, Sparkles } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const success = await login(email, password);
    setLoading(false);
    if (success) navigate('/');
  };

  const demoCredentials = [
    { label: 'Admin', email: 'admin@hotel.com', pass: 'admin123', role: 'Administrator', color: 'from-blue-500/20 to-indigo-500/10 border-blue-500/20', dot: 'bg-blue-400' },
    { label: 'Waiter', email: 'waiter@hotel.com', pass: 'waiter123', role: 'Floor Staff', color: 'from-green-500/20 to-emerald-500/10 border-green-500/20', dot: 'bg-green-400' },
    { label: 'Chef', email: 'chef@hotel.com', pass: 'chef123', role: 'Head Chef', color: 'from-orange-500/20 to-amber-500/10 border-orange-500/20', dot: 'bg-orange-400' },
  ];

  return (
    <div className="min-h-screen bg-surface flex" style={{
      background: 'linear-gradient(135deg, #09090b 0%, #0f0f12 40%, #131316 100%)'
    }}>
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] p-12 relative overflow-hidden"
        style={{
          background: 'linear-gradient(145deg, #0f0f12 0%, #1e1b4b 50%, #312e81 100%)',
          borderRight: '1px solid rgba(255,255,255,0.06)'
        }}>
        {/* Decorative circles */}
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.3) 0%, transparent 70%)' }} />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.4) 0%, transparent 70%)' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.2) 0%, transparent 70%)' }} />

        {/* Logo */}
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', boxShadow: '0 8px 24px rgba(245,158,11,0.3)' }}>
              <Crown size={24} className="text-black" />
            </div>
            <div>
              <p className="font-bold text-white text-lg tracking-wide" style={{ fontFamily: 'Playfair Display, serif' }}>Grand Hotel</p>
              <p className="text-[10px] text-gold-500/70 uppercase tracking-widest">Premium Management Suite</p>
            </div>
          </div>
        </div>

        {/* Center Content */}
        <div className="relative z-10 space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles size={16} className="text-gold-400" />
              <span className="text-xs font-semibold uppercase tracking-widest text-gold-400">Luxury Hospitality</span>
            </div>
            <h1 className="text-5xl font-bold leading-tight" style={{ fontFamily: 'Playfair Display, serif', color: '#fafafa' }}>
              Elevate Your<br />
              <span style={{
                background: 'linear-gradient(135deg, #fcd34d 0%, #f59e0b 50%, #d97706 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                Guest Experience
              </span>
            </h1>
            <p className="text-zinc-400 mt-4 text-base leading-relaxed">
              The complete management platform for world-class restaurants and hotels. Real-time operations, elegant simplicity.
            </p>
          </div>

          {/* Feature pills */}
          <div className="flex flex-wrap gap-2">
            {['Real-Time Orders', 'Kitchen Display', 'Smart Billing', 'QR Menus'].map((f) => (
              <span key={f} className="gold-badge text-[11px]">{f}</span>
            ))}
          </div>
        </div>

        {/* Footer quote */}
        <div className="relative z-10">
          <p className="text-zinc-600 text-xs italic">"Where technology meets hospitality excellence."</p>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        {/* Mobile logo */}
        <div className="lg:hidden flex items-center gap-3 mb-10">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' }}>
            <Crown size={20} className="text-black" />
          </div>
          <div>
            <p className="font-bold text-white" style={{ fontFamily: 'Playfair Display, serif' }}>Grand Hotel</p>
            <p className="text-[10px] text-gold-500/70 uppercase tracking-widest">Management</p>
          </div>
        </div>

        <div className="w-full max-w-sm animate-slide-up">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-1">Welcome back</h2>
            <p className="text-zinc-500 text-sm">Sign in to access the management suite</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Email Address</label>
              <input
                id="login-email"
                type="email"
                className="input-field"
                placeholder="you@grandhotel.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Password</label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  className="input-field pr-12"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              id="login-submit"
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5 text-base"
              style={{ fontWeight: 700 }}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn size={18} />
                  Sign In to Dashboard
                </>
              )}
            </button>
          </form>

          {/* Demo Credentials */}
          <div className="mt-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="gold-divider flex-1" />
              <span className="text-xs text-zinc-600 font-medium uppercase tracking-wider">Demo Access</span>
              <div className="gold-divider flex-1" />
            </div>

            <div className="space-y-2">
              {demoCredentials.map((cred) => (
                <button
                  key={cred.label}
                  type="button"
                  id={`demo-${cred.label.toLowerCase()}`}
                  onClick={() => { setEmail(cred.email); setPassword(cred.pass); }}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border bg-gradient-to-r ${cred.color} transition-all duration-200 hover:scale-[1.01]`}
                >
                  <div className={`w-2 h-2 rounded-full ${cred.dot}`} />
                  <div className="text-left">
                    <p className="text-sm font-semibold text-white">{cred.label}</p>
                    <p className="text-[11px] text-zinc-400">{cred.role} · {cred.email}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
