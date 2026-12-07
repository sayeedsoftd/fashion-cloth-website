import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Copy,
  Check,
  Smartphone,
  Landmark,
  Clock,
  ShieldAlert,
  Lock,
  Shield,
  AlertCircle,
} from 'lucide-react';
import {
  useStore,
  TAX_RATE,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
} from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { PAYMENT_METHODS } from '../data/orders';
import { formatPrice } from '../utils/currency';

export default function ManualCheckoutModal() {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const {
    cartItems,
    orders,
    paymentSettings,
    currency,
    isCheckoutOpen,
    setIsCheckoutOpen,
    submitOrder,
  } = useStore();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('bKash');
  const [senderInfo, setSenderInfo] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [error, setError] = useState('');
  const [submittedOrderId, setSubmittedOrderId] = useState(null);

  const submittedOrder = submittedOrderId
    ? orders.find((o) => o.id === submittedOrderId) || null
    : null;

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const tax = subtotal * TAX_RATE;
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const total = subtotal + tax + shipping;

  const handleCopy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for restricted clipboard contexts
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1800);
  };

  const handleClose = () => {
    setIsCheckoutOpen(false);
    setTimeout(() => {
      setSubmittedOrderId(null);
      setError('');
    }, 220);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim() || !phone.trim() || !deliveryAddress.trim()) {
      setError('Please enter your Full Name, Phone Number, and Delivery Address.');
      return;
    }
    if (!senderInfo.trim() || !transactionId.trim()) {
      setError(
        'Please provide both your Sender Phone/Account Name and Transaction ID (TrxID).'
      );
      return;
    }

    const order = submitOrder({
      customerName: fullName,
      customerPhone: phone,
      deliveryAddress,
      paymentMethod,
      senderInfo,
      transactionId,
    });

    if (order) {
      setSubmittedOrderId(order.id);
      setSenderInfo('');
      setTransactionId('');
    }
  };

  const activeWallet =
    paymentMethod === 'bKash'
      ? paymentSettings.bKash
      : paymentMethod === 'Nagad'
      ? paymentSettings.Nagad
      : null;

  return (
    <AnimatePresence>
      {isCheckoutOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md"
          />

          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.2 }}
              role="dialog"
              aria-modal="true"
              aria-label="Manual payment checkout"
              className="pointer-events-auto w-full max-w-3xl rounded-3xl bg-[#13131a] border border-[#272732] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
            >
              {/* Modal Top Bar */}
              <div className="px-6 py-4 border-b border-[#272732] flex items-center justify-between shrink-0">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff6200]">
                    STORE · Manual Payment Verification
                  </p>
                  <h2 className="text-lg font-extrabold text-white">
                    {submittedOrder
                      ? 'Order Confirmation'
                      : 'Complete Your Order'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close checkout"
                  className="w-8 h-8 rounded-full bg-[#1c1c24] border border-[#272732] flex items-center justify-center text-[#8a8f9d] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="overflow-y-auto p-6 space-y-6">
                {submittedOrderId && !submittedOrder ? (
                  <div className="py-12 text-center space-y-4">
                    <p className="text-base font-extrabold text-white">
                      Order record closed or completed.
                    </p>
                    <p className="text-xs text-[#8a8f9d]">
                      This order is no longer active in store records.
                    </p>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-5 py-2.5 rounded-full bg-[#ff6200] text-xs font-bold uppercase tracking-wider text-white cursor-pointer"
                    >
                      Continue Shopping
                    </button>
                  </div>
                ) : submittedOrder ? (
                  /* Order Confirmation / Verification Pending View */
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-lg mx-auto py-4 space-y-6 text-center"
                  >
                    <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center mx-auto">
                      <Clock className="w-8 h-8 text-[#ff6200]" />
                    </div>

                    <div className="space-y-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.14em] border ${
                          (submittedOrder.status || submittedOrder.fulfillmentStatus) ===
                          'Pending Approval'
                            ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                            : (submittedOrder.status || submittedOrder.fulfillmentStatus) ===
                              'Payment Failed / Rejected'
                            ? 'bg-rose-500/15 border-rose-500/40 text-rose-400'
                            : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                        }`}
                      >
                        {(submittedOrder.status || submittedOrder.fulfillmentStatus) ===
                        'Pending Approval'
                          ? 'Under Review / Pending Approval'
                          : submittedOrder.status || submittedOrder.fulfillmentStatus}
                      </span>
                      <h3 className="text-2xl font-extrabold text-white pt-1">
                        {submittedOrder.id}
                      </h3>
                      <p className="text-xs text-[#8a8f9d] leading-relaxed">
                        {(submittedOrder.status || submittedOrder.fulfillmentStatus) ===
                        'Pending Approval'
                          ? 'Your payment verification is in progress. Once the admin confirms your transaction, your order will be processed.'
                          : `Current fulfillment stage: ${
                              submittedOrder.status || submittedOrder.fulfillmentStatus
                            }.`}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#1c1c24] border border-[#272732] p-5 text-left space-y-3 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[#8a8f9d]">Payment Method</span>
                        <span className="font-bold text-white">
                          {submittedOrder.paymentMethod}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#8a8f9d]">Submitted TrxID</span>
                        <span className="font-mono font-bold text-[#ff6200]">
                          {submittedOrder.transactionId}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#8a8f9d]">Sender Info</span>
                        <span className="font-semibold text-white">
                          {submittedOrder.senderInfo}
                        </span>
                      </div>
                      <div className="pt-2.5 border-t border-[#272732] flex justify-between items-center">
                        <span className="font-bold text-white">Total Paid</span>
                        <span className="text-base font-extrabold text-[#ff6200]">
                          ${submittedOrder.total.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        type="button"
                        onClick={handleClose}
                        className="flex-1 py-3 px-5 rounded-xl bg-[#ff6200] hover:bg-[#f97316] text-xs font-bold uppercase tracking-[0.14em] text-white cursor-pointer"
                      >
                        Continue Shopping
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleClose();
                          navigate(isAdmin ? '/admin/orders' : '/admin/login');
                        }}
                        className="flex-1 py-3 px-5 rounded-xl bg-[#1c1c24] hover:bg-[#252532] border border-[#272732] text-xs font-bold uppercase tracking-[0.14em] text-white inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Shield className="w-3.5 h-3.5 text-[#ff6200]" />
                        Admin Orders
                      </button>
                    </div>
                  </motion.div>
                ) : cartItems.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <p className="text-sm font-bold text-white">
                      Your shopping bag is empty.
                    </p>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-5 py-2.5 rounded-full bg-[#ff6200] text-xs font-bold uppercase tracking-wider text-white cursor-pointer"
                    >
                      Return to Store
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmit}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                  >
                    {/* Left Column: Customer Info + Payment Method + TrxID */}
                    <div className="lg:col-span-7 space-y-5">
                      {error && (
                        <div
                          role="alert"
                          className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/35 text-xs text-rose-300"
                        >
                          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                          <span>{error}</span>
                        </div>
                      )}

                      {/* Customer Details */}
                      <div className="space-y-3">
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#ff6200]">
                          1 · Customer Information
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Full Name *"
                            aria-label="Full Name"
                            className="bg-[#1c1c24] border border-[#272732] focus:border-[#ff6200] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-[#8a8f9d] outline-none"
                          />
                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="Phone Number *"
                            aria-label="Phone Number"
                            className="bg-[#1c1c24] border border-[#272732] focus:border-[#ff6200] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-[#8a8f9d] outline-none"
                          />
                        </div>
                        <input
                          type="text"
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          placeholder="Full Delivery Address *"
                          aria-label="Delivery Address"
                          className="w-full bg-[#1c1c24] border border-[#272732] focus:border-[#ff6200] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-[#8a8f9d] outline-none"
                        />
                      </div>

                      {/* Payment Method Segmented Selector */}
                      <div className="space-y-3 pt-2 border-t border-[#272732]">
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#ff6200]">
                          2 · Select Payment Method
                        </p>
                        <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-[#0a0a0e] border border-[#272732]">
                          {PAYMENT_METHODS.map((method) => {
                            const active = paymentMethod === method;
                            return (
                              <button
                                key={method}
                                type="button"
                                onClick={() => setPaymentMethod(method)}
                                className={`py-2.5 px-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                  active
                                    ? 'bg-[#ff6200] text-white shadow-[0_4px_14px_rgba(255,98,0,0.4)]'
                                    : 'text-[#8a8f9d] hover:text-white'
                                }`}
                              >
                                {method === 'Bank Transfer' ? (
                                  <Landmark className="w-3.5 h-3.5 shrink-0" />
                                ) : (
                                  <Smartphone className="w-3.5 h-3.5 shrink-0" />
                                )}
                                <span className="truncate">{method}</span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Read-Only Dynamic Payment Instruction Box */}
                        <div className="rounded-2xl bg-[#1c1c24] border border-[#272732] p-4 space-y-3">
                          <div className="flex items-start gap-2 p-2.5 rounded-xl bg-[#ff6200]/10 border border-[#ff6200]/30 text-[11px] text-amber-200 leading-relaxed">
                            <ShieldAlert className="w-4 h-4 text-[#ff6200] shrink-0 mt-0.5" />
                            <span>
                              Send the total amount to this account and submit your Sender Phone Number &amp; Transaction ID below.
                            </span>
                          </div>

                          {activeWallet ? (
                            <div className="space-y-2.5 text-xs">
                              <div className="flex items-center justify-between">
                                <span className="text-[#8a8f9d]">
                                  {paymentMethod} Account Type
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full bg-[#13131a] border border-[#272732] text-[10px] font-bold uppercase tracking-wider text-[#ff6200]">
                                  {activeWallet.accountType}
                                </span>
                              </div>

                              <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#13131a] border border-[#272732]">
                                <div>
                                  <p className="text-[10px] uppercase tracking-wider text-[#8a8f9d]">
                                    {paymentMethod} Number
                                  </p>
                                  <p className="text-sm font-mono font-extrabold text-white mt-0.5 select-all">
                                    {activeWallet.accountNumber}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopy(
                                      activeWallet.accountNumber,
                                      paymentMethod
                                    )
                                  }
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1c1c24] hover:bg-[#272732] border border-[#272732] text-[11px] font-bold text-white cursor-pointer"
                                >
                                  {copiedKey === paymentMethod ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                                      Copied
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3.5 h-3.5 text-[#ff6200]" />
                                      Copy
                                    </>
                                  )}
                                </button>
                              </div>

                              <p className="text-[11px] text-[#8a8f9d] leading-relaxed">
                                {activeWallet.instructions}
                              </p>
                            </div>
                          ) : (
                            /* Bank Transfer Read-Only Details */
                            <div className="space-y-2 text-xs">
                              <div className="grid grid-cols-2 gap-2">
                                <div className="p-2.5 rounded-xl bg-[#13131a] border border-[#272732]">
                                  <p className="text-[10px] uppercase text-[#8a8f9d]">
                                    Bank Name
                                  </p>
                                  <p className="font-bold text-white mt-0.5">
                                    {paymentSettings.bankTransfer.bankName}
                                  </p>
                                </div>
                                <div className="p-2.5 rounded-xl bg-[#13131a] border border-[#272732]">
                                  <p className="text-[10px] uppercase text-[#8a8f9d]">
                                    Account Holder
                                  </p>
                                  <p className="font-bold text-white mt-0.5">
                                    {
                                      paymentSettings.bankTransfer
                                        .accountHolderName
                                    }
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#13131a] border border-[#272732]">
                                <div>
                                  <p className="text-[10px] uppercase text-[#8a8f9d]">
                                    Account Number
                                  </p>
                                  <p className="font-mono font-extrabold text-white mt-0.5 select-all">
                                    {paymentSettings.bankTransfer.accountNumber}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopy(
                                      paymentSettings.bankTransfer.accountNumber,
                                      'bank'
                                    )
                                  }
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1c1c24] hover:bg-[#272732] border border-[#272732] text-[11px] font-bold text-white cursor-pointer"
                                >
                                  {copiedKey === 'bank' ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                                      Copied
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3.5 h-3.5 text-[#ff6200]" />
                                      Copy
                                    </>
                                  )}
                                </button>
                              </div>

                              <div className="grid grid-cols-2 gap-2">
                                <div className="p-2.5 rounded-xl bg-[#13131a] border border-[#272732]">
                                  <p className="text-[10px] uppercase text-[#8a8f9d]">
                                    Branch
                                  </p>
                                  <p className="font-semibold text-white mt-0.5">
                                    {paymentSettings.bankTransfer.branch}
                                  </p>
                                </div>
                                <div className="p-2.5 rounded-xl bg-[#13131a] border border-[#272732]">
                                  <p className="text-[10px] uppercase text-[#8a8f9d]">
                                    Routing Number
                                  </p>
                                  <p className="font-mono font-semibold text-white mt-0.5">
                                    {paymentSettings.bankTransfer.routingNumber}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Transaction Submission Fields */}
                      <div className="space-y-3 pt-2 border-t border-[#272732]">
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#ff6200]">
                          3 · Transaction Verification Proof
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#8a8f9d]">
                              Sender Phone / Account Name *
                            </label>
                            <input
                              type="text"
                              value={senderInfo}
                              onChange={(e) => setSenderInfo(e.target.value)}
                              placeholder="e.g., 017XX-XXXXXX"
                              className="w-full bg-[#1c1c24] border border-[#272732] focus:border-[#ff6200] rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#8a8f9d]">
                              Transaction ID (TrxID) *
                            </label>
                            <input
                              type="text"
                              value={transactionId}
                              onChange={(e) => setTransactionId(e.target.value)}
                              placeholder="e.g., 9K4M8X2P1L"
                              className="w-full bg-[#1c1c24] border border-[#272732] focus:border-[#ff6200] rounded-xl px-3.5 py-2.5 text-xs font-mono text-white outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right Column: Order Summary + Confirm CTA */}
                    <div className="lg:col-span-5 rounded-2xl bg-[#1c1c24] border border-[#272732] p-5 space-y-4">
                      <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-white">
                        Order Summary ({cartItems.reduce((s, i) => s + i.quantity, 0)})
                      </h3>

                      <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                        {cartItems.map((item) => (
                          <div
                            key={`${item.product.id}-${item.size}`}
                            className="flex items-center justify-between gap-2.5 p-2 rounded-xl bg-[#13131a] border border-[#272732]"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={item.product.image}
                                alt={item.product.name}
                                className="w-10 h-12 rounded-lg bg-[#1c1c24] object-contain p-0.5 shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-white truncate">
                                  {item.product.name}
                                </p>
                                <p className="text-[10px] text-[#8a8f9d]">
                                  Size {item.size} · Qty {item.quantity}
                                </p>
                              </div>
                            </div>
                            <span className="text-xs font-bold text-white shrink-0">
                              {formatPrice(
                                item.product.price * item.quantity,
                                currency
                              )}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-3 border-t border-[#272732] space-y-1.5 text-xs">
                        <div className="flex justify-between text-[#8a8f9d]">
                          <span>Subtotal</span>
                          <span className="text-white font-semibold">
                            {formatPrice(subtotal, currency)}
                          </span>
                        </div>
                        <div className="flex justify-between text-[#8a8f9d]">
                          <span>Tax (8.5%)</span>
                          <span className="text-white font-semibold">
                            {formatPrice(tax, currency)}
                          </span>
                        </div>
                        <div className="flex justify-between text-[#8a8f9d]">
                          <span>Express Courier</span>
                          <span className="text-white font-semibold">
                            {shipping === 0
                              ? 'Complimentary'
                              : formatPrice(shipping, currency)}
                          </span>
                        </div>
                        <div className="pt-2 border-t border-[#272732] flex justify-between items-center">
                          <span className="text-sm font-bold text-white">
                            Total Payable
                          </span>
                          <span className="text-lg font-extrabold text-[#ff6200]">
                            {formatPrice(total, currency)}
                          </span>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3.5 px-4 rounded-xl bg-[#ff6200] hover:bg-[#f97316] text-white text-xs font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(255,98,0,0.4)] transition-colors cursor-pointer"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        Confirm &amp; Place Order
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
