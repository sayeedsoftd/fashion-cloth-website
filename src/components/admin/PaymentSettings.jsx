import { useState, useEffect } from 'react';
import {
  Smartphone,
  Landmark,
  Save,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function PaymentSettings() {
  const { paymentSettings, updatePaymentSettings } = useStore();

  const [draft, setDraft] = useState(paymentSettings);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    setDraft(paymentSettings);
  }, [paymentSettings]);

  const handleWalletChange = (provider, field, value) => {
    setDraft((prev) => ({
      ...prev,
      [provider]: {
        ...prev[provider],
        [field]: value,
      },
    }));
  };

  const handleBankChange = (field, value) => {
    setDraft((prev) => ({
      ...prev,
      bankTransfer: {
        ...prev.bankTransfer,
        [field]: value,
      },
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    updatePaymentSettings(draft);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2800);
  };

  return (
    <form
      onSubmit={handleSave}
      className="rounded-2xl bg-[#13131a] border border-[#272732] p-6 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#272732]">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#ff6200]" />
            <h2 className="text-sm font-extrabold uppercase tracking-[0.14em] text-white">
              Payment Receiving Accounts
            </h2>
          </div>
          <p className="text-xs text-[#8a8f9d]">
            Customers see these details as read-only instructions during manual checkout.
          </p>
        </div>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#ff6200] hover:bg-[#f97316] text-xs font-bold uppercase tracking-[0.14em] text-white shadow-[0_4px_16px_rgba(255,98,0,0.35)] transition-colors cursor-pointer shrink-0"
        >
          <Save className="w-3.5 h-3.5" />
          Save Accounts
        </button>
      </div>

      {savedBanner && (
        <div
          role="status"
          className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/35 text-xs font-semibold text-emerald-300"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            Payment receiving accounts saved and synced to customer checkout.
          </span>
        </div>
      )}

      {/* bKash & Nagad */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {['bKash', 'Nagad'].map((provider) => {
          const cfg = draft[provider];
          return (
            <div
              key={provider}
              className="rounded-2xl bg-[#1c1c24] border border-[#272732] p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#ff6200]" />
                  <h3 className="text-sm font-extrabold text-white">
                    {provider}
                  </h3>
                </div>
                <div className="inline-flex rounded-lg bg-[#13131a] border border-[#272732] p-0.5">
                  {['Merchant', 'Personal'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() =>
                        handleWalletChange(provider, 'accountType', type)
                      }
                      className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                        cfg.accountType === type
                          ? 'bg-[#ff6200] text-white'
                          : 'text-[#8a8f9d] hover:text-white'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#8a8f9d]">
                  Account Number
                </label>
                <input
                  type="text"
                  value={cfg.accountNumber}
                  onChange={(e) =>
                    handleWalletChange(provider, 'accountNumber', e.target.value)
                  }
                  placeholder="017XX-XXXXXX"
                  className="w-full bg-[#13131a] border border-[#272732] focus:border-[#ff6200] rounded-xl px-3.5 py-2 text-xs font-mono text-white outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#8a8f9d]">
                  Customer Instructions
                </label>
                <textarea
                  rows={2}
                  value={cfg.instructions}
                  onChange={(e) =>
                    handleWalletChange(provider, 'instructions', e.target.value)
                  }
                  className="w-full bg-[#13131a] border border-[#272732] focus:border-[#ff6200] rounded-xl px-3.5 py-2 text-xs text-white outline-none resize-none"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Bank Transfer */}
      <div className="rounded-2xl bg-[#1c1c24] border border-[#272732] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Landmark className="w-4 h-4 text-[#ff6200]" />
          <h3 className="text-sm font-extrabold text-white">Bank Transfer</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#8a8f9d]">
              Bank Name
            </label>
            <input
              type="text"
              value={draft.bankTransfer.bankName}
              onChange={(e) => handleBankChange('bankName', e.target.value)}
              className="w-full bg-[#13131a] border border-[#272732] focus:border-[#ff6200] rounded-xl px-3.5 py-2 text-xs text-white outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#8a8f9d]">
              Account Holder Name
            </label>
            <input
              type="text"
              value={draft.bankTransfer.accountHolderName}
              onChange={(e) =>
                handleBankChange('accountHolderName', e.target.value)
              }
              className="w-full bg-[#13131a] border border-[#272732] focus:border-[#ff6200] rounded-xl px-3.5 py-2 text-xs text-white outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#8a8f9d]">
              Account Number
            </label>
            <input
              type="text"
              value={draft.bankTransfer.accountNumber}
              onChange={(e) =>
                handleBankChange('accountNumber', e.target.value)
              }
              className="w-full bg-[#13131a] border border-[#272732] focus:border-[#ff6200] rounded-xl px-3.5 py-2 text-xs font-mono text-white outline-none"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2 lg:col-span-2">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#8a8f9d]">
              Branch
            </label>
            <input
              type="text"
              value={draft.bankTransfer.branch}
              onChange={(e) => handleBankChange('branch', e.target.value)}
              className="w-full bg-[#13131a] border border-[#272732] focus:border-[#ff6200] rounded-xl px-3.5 py-2 text-xs text-white outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#8a8f9d]">
              Routing Number
            </label>
            <input
              type="text"
              value={draft.bankTransfer.routingNumber}
              onChange={(e) =>
                handleBankChange('routingNumber', e.target.value)
              }
              className="w-full bg-[#13131a] border border-[#272732] focus:border-[#ff6200] rounded-xl px-3.5 py-2 text-xs font-mono text-white outline-none"
            />
          </div>
        </div>
      </div>
    </form>
  );
}
