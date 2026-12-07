import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Receipt,
  MapPin,
  CreditCard,
  Package,
  Check,
  Trash2,
} from 'lucide-react';
import { ORDER_STATUSES } from '../../data/orders';

export default function OrderDetailModal({
  order,
  onClose,
  onApprove,
  onReject,
  onUpdateStatus,
  onRequestDelete,
}) {
  const status = order ? order.status || order.fulfillmentStatus : '';
  const isDelivered =
    status === 'Delivered / Completed' || status === 'Delivered';

  return (
    <AnimatePresence>
      {order && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm"
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="pointer-events-auto w-full max-w-xl rounded-3xl bg-[#13131a] border border-[#272732] p-6 sm:p-7 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#272732]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#ff6200]/15 border border-[#ff6200]/40 flex items-center justify-center">
                    <Receipt className="w-5 h-5 text-[#ff6200]" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#ff6200]">
                      Verification Receipt
                    </p>
                    <h2 className="text-xl font-extrabold text-white">
                      {order.id}
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close order modal"
                  className="w-8 h-8 rounded-full bg-[#1c1c24] border border-[#272732] flex items-center justify-center text-[#8a8f9d] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Meta grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-[#1c1c24] border border-[#272732] space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[#8a8f9d]">
                    <MapPin className="w-3 h-3 text-[#ff6200]" />
                    Customer &amp; Destination
                  </div>
                  <p className="font-bold text-white">
                    {order.customer?.name || order.customerName}
                  </p>
                  <p className="font-mono text-[#8a8f9d]">
                    {order.customer?.phone || order.customerPhone || '—'}
                  </p>
                  <p className="text-[#8a8f9d] pt-1">
                    {order.customer?.address || order.shippingAddress}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#1c1c24] border border-[#272732] space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[#8a8f9d]">
                    <CreditCard className="w-3 h-3 text-[#ff6200]" />
                    Manual Payment Proof
                  </div>
                  <p className="font-bold text-white">{order.paymentMethod}</p>
                  <p className="text-[#8a8f9d]">
                    Sender:{' '}
                    <span className="text-white font-semibold">
                      {order.senderInfo || '—'}
                    </span>
                  </p>
                  <p className="text-[#8a8f9d]">
                    TrxID:{' '}
                    <span className="font-mono font-bold text-[#ff6200]">
                      {order.transactionId || '—'}
                    </span>
                  </p>
                  <div className="pt-1 flex items-center gap-2">
                    <span className="text-[11px] text-[#8a8f9d]">Status:</span>
                    <select
                      value={status}
                      onChange={(e) =>
                        onUpdateStatus?.(order.id, e.target.value)
                      }
                      className="bg-[#13131a] border border-[#272732] rounded-lg px-2 py-1 text-[11px] font-semibold text-white outline-none focus:border-[#ff6200]"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Line items */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#8a8f9d]">
                  <Package className="w-3.5 h-3.5 text-[#ff6200]" />
                  Purchased Items (
                  {order.items.reduce((a, i) => a + i.quantity, 0)})
                </div>
                <div className="space-y-2">
                  {order.items.map((item) => (
                    <div
                      key={`${item.productId}-${item.size}`}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#1c1c24] border border-[#272732]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-14 rounded-xl bg-[#13131a] border border-[#272732] object-contain p-1 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-[#8a8f9d]">
                            Size {item.size} · Qty {item.quantity} × $
                            {item.unitPrice}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-white tabular-nums shrink-0">
                        ${(item.unitPrice * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <div className="p-4 rounded-2xl bg-[#0a0a0e] border border-[#272732] space-y-2 text-xs">
                <div className="flex justify-between text-[#8a8f9d]">
                  <span>Subtotal</span>
                  <span className="text-white font-semibold">
                    ${order.subtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-[#8a8f9d]">
                  <span>Tax (8.5%)</span>
                  <span className="text-white font-semibold">
                    ${order.tax.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-[#8a8f9d]">
                  <span>Express Courier</span>
                  <span className="text-white font-semibold">
                    {order.shipping === 0
                      ? 'Complimentary'
                      : `$${order.shipping.toFixed(2)}`}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#272732] flex justify-between items-center">
                  <span className="text-sm font-bold text-white">Total</span>
                  <span className="text-lg font-extrabold text-[#ff6200]">
                    ${order.total.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Approve / Reject / Delete Footer Actions */}
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onApprove?.(order.id);
                    onClose();
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  Confirm / Approve
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onReject?.(order.id);
                    onClose();
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/35 text-xs font-bold uppercase tracking-wider text-rose-300 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  Reject
                </button>
                {isDelivered && onRequestDelete && (
                  <button
                    type="button"
                    onClick={() => onRequestDelete(order)}
                    className="w-full py-2.5 px-4 rounded-xl bg-rose-500/15 hover:bg-rose-600 border border-rose-500/45 text-xs font-bold uppercase tracking-wider text-rose-300 hover:text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete Record Permanently
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
