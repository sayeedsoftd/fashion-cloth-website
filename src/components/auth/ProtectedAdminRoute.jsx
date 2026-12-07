import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldAlert, ArrowLeft, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedAdminRoute({ children }) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Non-logged-in users are redirected immediately to /admin/login
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  // Logged-in customer attempting to access /admin/* receives 403 Forbidden
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#0a0a0e] text-white flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md rounded-3xl bg-[#13131a] border border-[#272732] p-8 text-center space-y-6 shadow-2xl"
        >
          <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7 text-rose-400" />
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-rose-400">
              403 · Forbidden Access
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              Administrator Privileges Required
            </h1>
            <p className="text-xs text-[#8a8f9d] leading-relaxed">
              Signed in as{' '}
              <span className="text-white font-semibold">{user?.email}</span>{' '}
              with role{' '}
              <span className="px-2 py-0.5 rounded-full bg-[#1c1c24] border border-[#272732] text-[#ff6200] font-bold uppercase text-[10px]">
                {user?.role}
              </span>
              . Customer sessions cannot access the Store Atelier Admin Portal.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#1c1c24] hover:bg-[#252531] border border-[#272732] text-xs font-bold uppercase tracking-[0.14em] text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Return to Store
            </button>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/admin/login', { replace: true });
              }}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#ff6200] hover:bg-[#f97316] text-xs font-bold uppercase tracking-[0.14em] text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Admin Sign In
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return children || <Outlet />;
}
