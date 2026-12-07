import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Eye,
  ShoppingBag,
  ArrowRight,
  Check,
  X,
  Copy,
  Trash2,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ORDER_STATUSES } from '../../data/orders';
import OrderDetailModal from '../../components/admin/OrderDetailModal';

const FILTER_TABS = [
  { key: 'all', label: 'All Orders' },
  { key: 'pending', label: 'Pending Verification' },
  { key: 'confirmed', label: 'Confirmed / Shipped' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'rejected', label: 'Rejected' },
];

export default function AdminOrders() {
  const {
    orders,
    approveOrder,
    rejectOrder,
    updateOrderStatus,
    deleteOrderPermanently,
  } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [orderToDelete, setOrderToDelete] = useState(null);
  const [copiedTrxId, setCopiedTrxId] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const handleCopyTrx = async (trxId) => {
    try {
      await navigator.clipboard.writeText(trxId);
    } catch {
      // Ignore clipboard failure
    }
    setCopiedTrxId(trxId);
    setTimeout(() => setCopiedTrxId(''), 1500);
  };

  const sortedAndFilteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return [...orders]
      .sort(
        (a, b) =>
          new Date(b.timestamp || b.createdAt).getTime() -
          new Date(a.timestamp || a.createdAt).getTime()
      )
      .filter((ord) => {
        const status = ord.status || ord.fulfillmentStatus;
        if (activeFilter === 'pending' && status !== 'Pending Approval') {
          return false;
        }
        if (
          activeFilter === 'confirmed' &&
          status !== 'Confirmed / Processing' &&
          status !== 'Shipped'
        ) {
          return false;
        }
        if (
          activeFilter === 'delivered' &&
          status !== 'Delivered / Completed' &&
          status !== 'Delivered'
        ) {
          return false;
        }
        if (
          activeFilter === 'rejected' &&
          status !== 'Payment Failed / Rejected'
        ) {
          return false;
        }

        if (q) {
          const name = (ord.customer?.name || ord.customerName || '').toLowerCase();
          const phone = (ord.customer?.phone || ord.customerPhone || '').toLowerCase();
          const trx = (ord.transactionId || '').toLowerCase();
          const sender = (ord.senderInfo || '').toLowerCase();
          if (
            !ord.id.toLowerCase().includes(q) &&
            !name.includes(q) &&
            !phone.includes(q) &&
            !trx.includes(q) &&
            !sender.includes(q)
          ) {
            return false;
          }
        }
        return true;
      });
  }, [orders, searchQuery, activeFilter]);

  const activeOrder = orders.find((o) => o.id === selectedOrderId) || null;
  const pendingCount = orders.filter(
    (o) => (o.status || o.fulfillmentStatus) === 'Pending Approval'
  ).length;

  const confirmPermanentDelete = () => {
    if (!orderToDelete) return;
    if (selectedOrderId === orderToDelete.id) {
      setSelectedOrderId(null);
    }
    deleteOrderPermanently(orderToDelete.id);
    setOrderToDelete(null);
    setToastMessage('Order deleted successfully.');
    setTimeout(() => setToastMessage(''), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#ff6200]">
            Manual Payment Verification &amp; Fulfillment
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Customer Orders ({sortedAndFilteredOrders.length})
          </h1>
        </div>

        {pendingCount > 0 && (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-amber-500/10 border border-amber-500/35 text-xs font-bold text-amber-300">
            <span className="w-2 h-2 rounded-full bg-[#ff6200] animate-pulse" />
            {pendingCount} Pending Verification
          </div>
        )}
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-4 rounded-2xl bg-[#13131a] border border-[#272732]">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveFilter(tab.key)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#ff6200] text-white'
                    : 'bg-[#1c1c24] text-[#8a8f9d] hover:text-white border border-[#272732]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:max-w-xs">
          <Search className="w-4 h-4 text-[#8a8f9d] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Order ID, Name, Phone, TrxID..."
            className="w-full bg-[#1c1c24] border border-[#272732] focus:border-[#ff6200] rounded-xl pl-10 pr-4 py-2 text-xs text-white outline-none"
          />
        </div>
      </div>

      {/* Empty State vs Orders Table */}
      {orders.length === 0 ? (
        <div className="rounded-3xl bg-[#13131a] border border-[#272732] p-14 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#1c1c24] border border-[#272732] flex items-center justify-center mx-auto">
            <ShoppingBag className="w-6 h-6 text-[#ff6200]" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="text-base font-bold text-white">
              No customer orders yet.
            </h2>
            <p className="text-xs text-[#8a8f9d] leading-relaxed">
              No customer orders yet. Incoming checkouts will appear here in real-time.
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1c1c24] hover:bg-[#252532] border border-[#272732] text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors"
          >
            Preview Customer Storefront
            <ArrowRight className="w-3.5 h-3.5 text-[#ff6200]" />
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#13131a] border border-[#272732] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[1200px]">
              <thead className="bg-[#1c1c24] border-b border-[#272732] text-[10px] font-bold uppercase tracking-[0.14em] text-[#8a8f9d]">
                <tr>
                  <th className="px-4 py-3.5">Order ID</th>
                  <th className="px-4 py-3.5">Customer Details</th>
                  <th className="px-4 py-3.5">Purchased Items</th>
                  <th className="px-4 py-3.5">Total</th>
                  <th className="px-4 py-3.5">Method</th>
                  <th className="px-4 py-3.5">Sender Info</th>
                  <th className="px-4 py-3.5">Transaction ID (TrxID)</th>
                  <th className="px-4 py-3.5">Workflow Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#272732]">
                {sortedAndFilteredOrders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-5 py-12 text-center text-xs text-[#8a8f9d]"
                    >
                      No orders match your filter criteria.
                    </td>
                  </tr>
                ) : (
                  sortedAndFilteredOrders.map((ord) => {
                    const status = ord.status || ord.fulfillmentStatus;
                    const isPending = status === 'Pending Approval';
                    const isRejected = status === 'Payment Failed / Rejected';
                    const isDelivered =
                      status === 'Delivered / Completed' ||
                      status === 'Delivered';
                    const customerName = ord.customer?.name || ord.customerName;
                    const customerPhone =
                      ord.customer?.phone || ord.customerPhone || '—';

                    return (
                      <tr
                        key={ord.id}
                        className="hover:bg-[#1c1c24]/50 transition-colors"
                      >
                        <td className="px-4 py-4 whitespace-nowrap">
                          <p className="font-extrabold text-white">{ord.id}</p>
                          <p className="text-[10px] text-[#8a8f9d] mt-0.5">
                            {new Date(
                              ord.timestamp || ord.createdAt
                            ).toLocaleString()}
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          <p className="font-bold text-white">{customerName}</p>
                          <p className="text-[11px] font-mono text-[#8a8f9d]">
                            {customerPhone}
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          <div className="space-y-1.5">
                            {ord.items.map((item) => (
                              <div
                                key={`${item.productId}-${item.size}`}
                                className="flex items-center gap-2"
                              >
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-8 h-9 rounded-lg bg-[#1c1c24] border border-[#272732] object-contain p-0.5 shrink-0"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-white truncate max-w-[160px]">
                                    {item.name}
                                  </p>
                                  <p className="text-[10px] text-[#8a8f9d]">
                                    Size {item.size} · Qty {item.quantity}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </td>

                        <td className="px-4 py-4 font-extrabold text-white tabular-nums whitespace-nowrap">
                          ${ord.total.toFixed(2)}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <span className="px-2.5 py-1 rounded-lg bg-[#1c1c24] border border-[#272732] text-[11px] font-bold text-white">
                            {ord.paymentMethod}
                          </span>
                        </td>

                        <td className="px-4 py-4 font-medium text-white whitespace-nowrap">
                          {ord.senderInfo || '—'}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0a0a0e] border border-[#272732]">
                            <span className="font-mono font-bold text-[#ff6200]">
                              {ord.transactionId || '—'}
                            </span>
                            {ord.transactionId && (
                              <button
                                type="button"
                                onClick={() => handleCopyTrx(ord.transactionId)}
                                aria-label="Copy TrxID"
                                className="text-[#8a8f9d] hover:text-white cursor-pointer"
                              >
                                {copiedTrxId === ord.transactionId ? (
                                  <Check className="w-3 h-3 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </button>
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <select
                            value={status}
                            onChange={(e) =>
                              updateOrderStatus(ord.id, e.target.value)
                            }
                            aria-label={`Workflow status for ${ord.id}`}
                            className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold border outline-none cursor-pointer bg-[#1c1c24] ${
                              isPending
                                ? 'border-amber-500/45 text-amber-300'
                                : isRejected
                                ? 'border-rose-500/45 text-rose-400'
                                : status === 'Shipped'
                                ? 'border-sky-500/45 text-sky-400'
                                : 'border-emerald-500/45 text-emerald-400'
                            }`}
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option
                                key={st}
                                value={st}
                                className="bg-[#13131a] text-white"
                              >
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="px-4 py-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {isPending && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => approveOrder(ord.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-[11px] font-bold text-emerald-300 cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => rejectOrder(ord.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/35 text-[11px] font-bold text-rose-300 cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  Reject
                                </button>
                              </>
                            )}

                            <button
                              type="button"
                              onClick={() => setSelectedOrderId(ord.id)}
                              aria-label="View order breakdown"
                              className="p-1.5 rounded-lg bg-[#1c1c24] hover:bg-[#272732] border border-[#272732] text-[#8a8f9d] hover:text-white cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5 text-[#ff6200]" />
                            </button>

                            <button
                              type="button"
                              onClick={() => setOrderToDelete(ord)}
                              aria-label={`Delete order ${ord.id}`}
                              title="Delete order"
                              className="p-1.5 rounded-lg bg-[#1c1c24] border border-red-500/30 hover:bg-red-500/10 text-red-400 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <OrderDetailModal
        order={activeOrder}
        onClose={() => setSelectedOrderId(null)}
        onApprove={approveOrder}
        onReject={rejectOrder}
        onUpdateStatus={updateOrderStatus}
        onRequestDelete={(ord) => {
          setSelectedOrderId(null);
          setOrderToDelete(ord);
        }}
      />

      {/* Permanent Order Deletion Safety Confirmation Dialog */}
      <AnimatePresence>
        {orderToDelete && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOrderToDelete(null)}
              className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md"
            />
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 12 }}
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="delete-order-title"
                className="pointer-events-auto w-full max-w-md rounded-3xl bg-[#13131a] border border-rose-500/40 p-6 sm:p-7 shadow-2xl space-y-5"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-rose-500/15 border border-rose-500/40 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5 text-rose-400" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-rose-400">
                      Permanent Purge · {orderToDelete.id}
                    </p>
                    <h2
                      id="delete-order-title"
                      className="text-lg font-extrabold text-white"
                    >
                      Confirm Order Deletion
                    </h2>
                  </div>
                </div>

                <p className="text-xs text-[#8a8f9d] leading-relaxed">
                  Are you sure you want to delete order{' '}
                  <span className="font-bold text-white">{orderToDelete.id}</span>?
                  This cannot be undone.
                </p>

                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setOrderToDelete(null)}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-[#1c1c24] hover:bg-[#272732] border border-[#272732] text-xs font-bold uppercase tracking-wider text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={confirmPermanentDelete}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold uppercase tracking-wider text-white flex items-center justify-center gap-1.5 shadow-[0_6px_20px_rgba(225,29,72,0.4)] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Permanently
                  </button>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>

      {/* Delete Success Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            role="status"
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#13131a] border border-emerald-500/40 shadow-2xl text-xs font-bold text-white"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
