import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, PackageCheck, Clock, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function OrderTrackerModal({ isOpen, onClose }) {
  const { orders } = useStore();
  const [queryId, setQueryId] = useState('');
  const [searchedId, setSearchedId] = useState('');

  const matchedOrder = searchedId
    ? orders.find(
        (o) => o.id.toLowerCase() === searchedId.trim().toLowerCase()
      ) || null
    : null;

  const handleLookup = (e) => {
    e.preventDefault();
    if (!queryId.trim()) return;
    setSearchedId(queryId.trim());
  };

  const handleClose = () => {
    setQueryId('');
    setSearchedId('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md"
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              role="dialog"
              aria-modal="true"
              aria-label="Track your order"
              className="pointer-events-auto w-full max-w-md rounded-3xl bg-[#13131a] border border-[#272732] p-6 sm:p-7 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#272732]">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#ff6200]">
                    STORE · Order Tracking
                  </p>
                  <h2 className="text-lg font-extrabold text-white">
                    Track Order Status
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close tracker"
                  className="w-8 h-8 rounded-full bg-[#1c1c24] border border-[#272732] flex items-center justify-center text-[#8a8f9d] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleLookup} className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-[#8a8f9d] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={queryId}
                    onChange={(e) => setQueryId(e.target.value)}
                    placeholder="Enter Order ID (e.g., ORD-179...)"
                    className="w-full bg-[#1c1c24] border border-[#272732] focus:border-[#ff6200] rounded-xl pl-9 pr-3 py-2.5 text-xs font-mono text-white outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-[#ff6200] hover:bg-[#f97316] text-xs font-bold uppercase tracking-wider text-white cursor-pointer"
                >
                  Track
                </button>
              </form>

              {searchedId && (
                <div className="rounded-2xl bg-[#1c1c24] border border-[#272732] p-5">
                  {matchedOrder ? (
                    <div className="space-y-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-white text-sm">
                          {matchedOrder.id}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-[#ff6200]/15 border border-[#ff6200]/40 text-[10px] font-bold uppercase tracking-wider text-[#ff6200]">
                          {matchedOrder.status || matchedOrder.fulfillmentStatus}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[#8a8f9d]">
                        {(matchedOrder.status || matchedOrder.fulfillmentStatus) ===
                        'Pending Approval' ? (
                          <Clock className="w-4 h-4 text-amber-300 shrink-0" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        )}
                        <span>
                          TrxID:{' '}
                          <span className="font-mono text-white">
                            {matchedOrder.transactionId}
                          </span>
                        </span>
                      </div>
                      <div className="pt-2 border-t border-[#272732] flex justify-between font-bold">
                        <span className="text-[#8a8f9d]">Total</span>
                        <span className="text-white">
                          ${matchedOrder.total.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-3 space-y-2">
                      <PackageCheck className="w-7 h-7 text-[#8a8f9d] mx-auto" />
                      <p className="text-sm font-bold text-white">
                        Order record closed or completed.
                      </p>
                      <p className="text-[11px] text-[#8a8f9d]">
                        No active record exists for{' '}
                        <span className="font-mono text-white">
                          {searchedId}
                        </span>
                        .
                      </p>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
