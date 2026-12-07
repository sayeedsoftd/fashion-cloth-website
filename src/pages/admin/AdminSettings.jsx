import { useNavigate } from 'react-router-dom';
import { ShieldCheck, KeyRound, UserCheck, RotateCcw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { TAX_RATE, FREE_SHIPPING_THRESHOLD } from '../../context/StoreContext';
import PaymentSettings from '../../components/admin/PaymentSettings';

export default function AdminSettings() {
  const { user, loginCustomer } = useAuth();
  const navigate = useNavigate();

  const handleTestCustomerGuard = () => {
    loginCustomer('Aria Vance', 'aria.vance@atelier.co');
    navigate('/admin');
  };

  const handleResetDemoData = () => {
    localStorage.removeItem('store_atelier_state_v3');
    window.location.reload();
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#ff6200]">
          Portal Configuration
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Payment Accounts & Security Settings
        </h1>
      </div>

      {/* Payment Receiving Account Configuration */}
      <PaymentSettings />

      {/* Active JWT Session */}
      <div className="rounded-2xl bg-[#13131a] border border-[#272732] p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-[#ff6200]" />
          <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-white">
            Active Administrator Session
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-[#1c1c24] border border-[#272732]">
            <p className="text-[10px] uppercase tracking-wider text-[#8a8f9d]">
              Identity
            </p>
            <p className="font-bold text-white mt-1">{user?.name}</p>
            <p className="text-[#8a8f9d]">{user?.email}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#1c1c24] border border-[#272732]">
            <p className="text-[10px] uppercase tracking-wider text-[#8a8f9d]">
              RBAC Role
            </p>
            <p className="font-extrabold text-[#ff6200] uppercase mt-1">
              {user?.role}
            </p>
            <p className="text-[#8a8f9d]">Full read/write access</p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#1c1c24] border border-[#272732]">
            <p className="text-[10px] uppercase tracking-wider text-[#8a8f9d]">
              Commerce Rules
            </p>
            <p className="font-bold text-white mt-1">
              Tax {(TAX_RATE * 100).toFixed(1)}%
            </p>
            <p className="text-[#8a8f9d]">
              Free Courier &ge; ${FREE_SHIPPING_THRESHOLD}
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#0a0a0e] border border-[#272732] space-y-1">
          <p className="text-[10px] uppercase tracking-wider text-[#8a8f9d] flex items-center gap-1.5">
            <KeyRound className="w-3 h-3 text-[#ff6200]" />
            Session JWT Token
          </p>
          <p className="text-[11px] font-mono text-[#8a8f9d] break-all">
            {user?.token}
          </p>
        </div>
      </div>

      {/* RBAC & Demo Reset Actions */}
      <div className="rounded-2xl bg-[#13131a] border border-[#272732] p-6 space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-white">
          Verification & Sandbox Utilities
        </h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={handleTestCustomerGuard}
            className="flex-1 py-3 px-4 rounded-xl bg-[#1c1c24] hover:bg-[#252530] border border-[#272732] text-xs font-bold text-white flex items-center justify-center gap-2 cursor-pointer"
          >
            <UserCheck className="w-4 h-4 text-[#ff6200]" />
            Switch to Customer Role (Test 403 Guard)
          </button>
          <button
            type="button"
            onClick={handleResetDemoData}
            className="flex-1 py-3 px-4 rounded-xl bg-[#1c1c24] hover:bg-rose-500/15 border border-[#272732] hover:border-rose-500/40 text-xs font-bold text-[#8a8f9d] hover:text-rose-300 flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Catalog, Orders & Payment Settings
          </button>
        </div>
      </div>
    </div>
  );
}
