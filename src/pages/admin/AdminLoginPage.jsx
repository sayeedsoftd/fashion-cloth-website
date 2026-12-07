import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowLeft,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth, ADMIN_DEMO_CREDENTIALS } from '../../context/AuthContext';

export default function AdminLoginPage() {
  const { isAdmin, loginAdmin, loginCustomer } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from?.pathname || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  if (isAdmin) {
    return <Navigate to={redirectTarget} replace />;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both your administrator email and password.');
      return;
    }
    const res = loginAdmin(email, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate(redirectTarget, { replace: true });
  };

  const handleAutofillDemo = () => {
    setEmail(ADMIN_DEMO_CREDENTIALS.email);
    setPassword(ADMIN_DEMO_CREDENTIALS.password);
    setError('');
  };

  const handleTestCustomerGuard = () => {
    loginCustomer('Aria Vance', 'aria@client.atelier');
    navigate('/admin', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#0a0a0e] text-white flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Subtle amber ambient radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 w-[560px] h-[320px] bg-[#ff6200]/[0.07] blur-[130px] rounded-full"
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="relative w-full max-w-md space-y-5"
      >
        {/* Top back link */}
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#8a8f9d] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Storefront
          </Link>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#ff6200] shadow-[0_0_10px_rgba(255,98,0,0.8)]" />
            <span className="text-sm font-extrabold tracking-[0.22em] uppercase">
              STORE
            </span>
          </div>
        </div>

        {/* Auth Card */}
        <div className="rounded-3xl bg-[#13131a] border border-[#272732] p-7 sm:p-8 shadow-2xl space-y-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1c1c24] border border-[#272732] text-[10px] font-bold uppercase tracking-[0.18em] text-[#ff6200]">
              <ShieldCheck className="w-3 h-3" />
              RBAC Portal Access
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white pt-1">
              Administrator Sign In
            </h1>
            <p className="text-xs text-[#8a8f9d]">
              Authenticate to manage atelier inventory, live orders, and revenue analytics.
            </p>
          </div>

          {/* Error Banner */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/35 text-xs text-rose-300"
              >
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-email"
                className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#8a8f9d]"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8a8f9d] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="abusayeedt202@gmail.com"
                  autoComplete="email"
                  className="w-full bg-[#1c1c24] border border-[#272732] focus:border-[#ff6200] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#8a8f9d]/60 outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#8a8f9d]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8a8f9d] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  autoComplete="current-password"
                  className="w-full bg-[#1c1c24] border border-[#272732] focus:border-[#ff6200] rounded-xl pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-[#8a8f9d]/60 outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8a8f9d] hover:text-white cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <motion.button
              type="submit"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="w-full py-3 rounded-xl bg-[#ff6200] hover:bg-[#f97316] text-white text-xs font-bold uppercase tracking-[0.18em] shadow-[0_8px_24px_rgba(255,98,0,0.35)] transition-colors cursor-pointer"
            >
              Sign In to Admin Portal
            </motion.button>
          </form>

          {/* Sandbox Demo Credentials & RBAC Test Helper */}
          <div className="pt-4 border-t border-[#272732] space-y-3">
            <div className="p-3 rounded-2xl bg-[#1c1c24] border border-[#272732] flex items-center justify-between gap-3">
              <div className="text-[11px] space-y-0.5 min-w-0">
                <p className="font-semibold text-white">Demo Admin Credentials</p>
                <p className="text-[#8a8f9d] truncate">
                  {ADMIN_DEMO_CREDENTIALS.email} / {ADMIN_DEMO_CREDENTIALS.password}
                </p>
              </div>
              <button
                type="button"
                onClick={handleAutofillDemo}
                className="shrink-0 px-3 py-1.5 rounded-lg bg-[#13131a] border border-[#272732] hover:border-[#ff6200] text-[11px] font-bold text-[#ff6200] transition-colors cursor-pointer"
              >
                Auto-fill
              </button>
            </div>

            <button
              type="button"
              onClick={handleTestCustomerGuard}
              className="w-full py-2 px-3 rounded-xl bg-[#0a0a0e] hover:bg-[#1c1c24] border border-[#272732] text-[11px] font-semibold text-[#8a8f9d] hover:text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#8a8f9d]" />
              Simulate Customer Login (Verify 403 Guard)
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
