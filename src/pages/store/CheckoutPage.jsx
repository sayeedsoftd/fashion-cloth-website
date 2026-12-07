import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Clock,
  Smartphone,
  Landmark,
  Lock,
  Shield,
  ShieldAlert,
  Copy,
  Check,
} from 'lucide-react';
import {
  useStore,
  TAX_RATE,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
} from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { PAYMENT_METHODS } from '../../data/orders';
import { formatPrice } from '../../utils/currency';
import Header from '../../components/Header';
import CartDrawer from '../../components/CartDrawer';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const {
    cartItems,
    orders,
    wishlistIds,
    paymentSettings,
    currency,
    setCurrency,
    language,
    setLanguage,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    updateCartSize,
    removeCartItem,
    submitOrder,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('bKash');
  const [senderInfo, setSenderInfo] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [formError, setFormError] = useState('');
  const [completedOrderId, setCompletedOrderId] = useState(null);

  const completedOrder = completedOrderId
    ? orders.find((o) => o.id === completedOrderId) || null
    : null;

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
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
      // Ignore clipboard failure
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1800);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    if (!customerName.trim() || !customerPhone.trim() || !deliveryAddress.trim()) {
      setFormError('Please fill in Full Name, Phone Number, and Delivery Address.');
      return;
    }
    if (!senderInfo.trim() || !transactionId.trim()) {
      setFormError('Please enter your Sender Phone/Account and Transaction ID (TrxID).');
      return;
    }
    const order = submitOrder({
      customerName,
      customerPhone,
      deliveryAddress,
      paymentMethod,
      senderInfo,
      transactionId,
    });
    if (order) {
      setCompletedOrderId(order.id);
    }
  };

  const activeWallet =
    paymentMethod === 'bKash'
      ? paymentSettings.bKash
      : paymentMethod === 'Nagad'
      ? paymentSettings.Nagad
      : null;

  return (
    <div className="min-h-screen bg-[#0a0a0e] text-white">
      <Header
        activeTab="Shop"
        onTabChange={(tab) => navigate(tab === 'New Arrivals' ? '/' : '/shop')}
        currency={currency}
        onCurrencyChange={setCurrency}
        language={language}
        onLanguageChange={setLanguage}
        wishlistCount={wishlistIds.length}
        cartCount={totalCount}
        onOpenCart={() => setIsCartOpen(true)}
        showSearch={false}
      />

      <main className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20">
        {completedOrderId && !completedOrder ? (
          <div className="max-w-lg mx-auto rounded-3xl bg-[#13131a] border border-[#272732] p-10 text-center space-y-4">
            <h1 className="text-xl font-extrabold text-white">
              Order record closed or completed.
            </h1>
            <p className="text-xs text-[#8a8f9d]">
              This order is no longer active in store records.
            </p>
            <Link
              to="/shop"
              className="inline-flex px-6 py-2.5 rounded-full bg-[#ff6200] text-xs font-bold uppercase tracking-wider text-white"
            >
              Continue Shopping
            </Link>
          </div>
        ) : completedOrder ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-xl mx-auto rounded-3xl bg-[#13131a] border border-[#272732] p-7 sm:p-9 space-y-6 shadow-2xl text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center mx-auto">
              <Clock className="w-8 h-8 text-[#ff6200]" />
            </div>
            <div className="space-y-2">
              <span className="inline-flex px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-[11px] font-bold uppercase tracking-[0.14em] text-amber-300">
                Under Review / Pending Approval
              </span>
              <h1 className="text-2xl font-extrabold text-white pt-1">
                {completedOrder.id}
              </h1>
              <p className="text-xs text-[#8a8f9d] leading-relaxed">
                Your payment verification is in progress. Once the admin confirms your transaction, your order will be processed.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#1c1c24] border border-[#272732] text-left space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#8a8f9d]">Method</span>
                <span className="font-bold text-white">
                  {completedOrder.paymentMethod}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8a8f9d]">TrxID</span>
                <span className="font-mono font-bold text-[#ff6200]">
                  {completedOrder.transactionId}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8a8f9d]">Total Paid</span>
                <span className="font-extrabold text-white">
                  ${completedOrder.total.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                to="/shop"
                className="flex-1 py-3 px-5 rounded-xl bg-[#ff6200] hover:bg-[#f97316] text-xs font-bold uppercase tracking-[0.14em] text-white"
              >
                Continue Shopping
              </Link>
              <Link
                to={isAdmin ? '/admin/orders' : '/admin/login'}
                className="flex-1 py-3 px-5 rounded-xl bg-[#1c1c24] border border-[#272732] text-xs font-bold uppercase tracking-[0.14em] text-white inline-flex items-center justify-center gap-2"
              >
                <Shield className="w-3.5 h-3.5 text-[#ff6200]" />
                Admin Orders
              </Link>
            </div>
          </motion.div>
        ) : cartItems.length === 0 ? (
          <div className="rounded-3xl bg-[#13131a] border border-[#272732] p-12 text-center space-y-4">
            <h1 className="text-xl font-bold">Your bag is empty</h1>
            <p className="text-xs text-[#8a8f9d]">
              Add items from the storefront before checking out.
            </p>
            <Link
              to="/shop"
              className="inline-flex px-6 py-2.5 rounded-full bg-[#ff6200] text-xs font-bold uppercase tracking-wider text-white"
            >
              Return to Shop
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <Link
                to="/cart"
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#8a8f9d] hover:text-white mb-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Bag
              </Link>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Manual Payment Checkout
              </h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
              <form
                onSubmit={handleSubmit}
                className="lg:col-span-7 rounded-3xl bg-[#13131a] border border-[#272732] p-6 sm:p-8 space-y-6"
              >
                {formError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/35 text-xs text-rose-300">
                    {formError}
                  </div>
                )}

                <div className="space-y-4">
                  <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#ff6200]">
                    1 · Customer &amp; Delivery Info
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Full Name *"
                      className="bg-[#1c1c24] border border-[#272732] focus:border-[#ff6200] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                    />
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Phone Number *"
                      className="bg-[#1c1c24] border border-[#272732] focus:border-[#ff6200] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                    />
                  </div>
                  <input
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Delivery Address *"
                    className="w-full bg-[#1c1c24] border border-[#272732] focus:border-[#ff6200] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>

                <div className="space-y-3 pt-4 border-t border-[#272732]">
                  <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#ff6200]">
                    2 · Payment Method &amp; Instructions
                  </h2>
                  <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-[#0a0a0e] border border-[#272732]">
                    {PAYMENT_METHODS.map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`py-2.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                          paymentMethod === method
                            ? 'bg-[#ff6200] text-white'
                            : 'text-[#8a8f9d] hover:text-white'
                        }`}
                      >
                        {method === 'Bank Transfer' ? (
                          <Landmark className="w-3.5 h-3.5" />
                        ) : (
                          <Smartphone className="w-3.5 h-3.5" />
                        )}
                        {method}
                      </button>
                    ))}
                  </div>

                  <div className="rounded-2xl bg-[#1c1c24] border border-[#272732] p-4 space-y-3">
                    <div className="flex items-start gap-2 p-2.5 rounded-xl bg-[#ff6200]/10 border border-[#ff6200]/30 text-[11px] text-amber-200">
                      <ShieldAlert className="w-4 h-4 text-[#ff6200] shrink-0 mt-0.5" />
                      <span>
                        Send the total amount to this account and submit your Sender Phone Number &amp; Transaction ID below.
                      </span>
                    </div>

                    {activeWallet ? (
                      <div className="space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-[#8a8f9d]">
                            {paymentMethod} ({activeWallet.accountType})
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(activeWallet.accountNumber, paymentMethod)
                            }
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#ff6200] cursor-pointer"
                          >
                            {copiedKey === paymentMethod ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                Copy {activeWallet.accountNumber}
                              </>
                            )}
                          </button>
                        </div>
                        <p className="text-[11px] text-[#8a8f9d]">
                          {activeWallet.instructions}
                        </p>
                      </div>
                    ) : (
                      <div className="text-xs space-y-1">
                        <p className="font-bold text-white">
                          {paymentSettings.bankTransfer.bankName} —{' '}
                          {paymentSettings.bankTransfer.accountHolderName}
                        </p>
                        <p className="font-mono text-[#ff6200]">
                          Acc: {paymentSettings.bankTransfer.accountNumber} · Routing:{' '}
                          {paymentSettings.bankTransfer.routingNumber}
                        </p>
                        <p className="text-[11px] text-[#8a8f9d]">
                          Branch: {paymentSettings.bankTransfer.branch}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <input
                      type="text"
                      value={senderInfo}
                      onChange={(e) => setSenderInfo(e.target.value)}
                      placeholder="Sender Phone / Account Name *"
                      className="bg-[#1c1c24] border border-[#272732] focus:border-[#ff6200] rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                    />
                    <input
                      type="text"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      placeholder="Transaction ID (TrxID) *"
                      className="bg-[#1c1c24] border border-[#272732] focus:border-[#ff6200] rounded-xl px-3.5 py-2.5 text-xs font-mono text-white outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-6 rounded-2xl bg-[#ff6200] hover:bg-[#f97316] text-white text-xs font-bold uppercase tracking-[0.18em] flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(255,98,0,0.4)] cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  Confirm &amp; Place Order · {formatPrice(total, currency)}
                </button>
              </form>

              {/* Right Summary */}
              <div className="lg:col-span-5 rounded-3xl bg-[#13131a] border border-[#272732] p-6 space-y-5">
                <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-white">
                  Bag Summary ({totalCount})
                </h2>
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {cartItems.map((item) => (
                    <div
                      key={`${item.product.id}-${item.size}`}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-[#1c1c24] border border-[#272732]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-12 h-14 rounded-xl bg-[#13131a] object-contain p-1 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">
                            {item.product.name}
                          </p>
                          <p className="text-[11px] text-[#8a8f9d]">
                            Size {item.size} · Qty {item.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-white shrink-0">
                        {formatPrice(item.product.price * item.quantity, currency)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-[#272732] space-y-2 text-xs">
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
                    <span className="text-sm font-bold">Total</span>
                    <span className="text-xl font-extrabold text-[#ff6200]">
                      {formatPrice(total, currency)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={updateCartQuantity}
        onUpdateSize={updateCartSize}
        onRemoveItem={removeCartItem}
        currency={currency}
      />
    </div>
  );
}
