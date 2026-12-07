import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { formatPrice } from '../utils/currency';
import {
  useStore,
  TAX_RATE,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
} from '../context/StoreContext';

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onUpdateSize,
  onRemoveItem,
  currency,
}) {
  const { setIsCheckoutOpen } = useStore();

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const tax = subtotal * TAX_RATE;
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const total = subtotal + tax + shipping;
  const freeShippingProgress = Math.min(
    (subtotal / FREE_SHIPPING_THRESHOLD) * 100,
    100
  );

  const handleOpenManualCheckout = () => {
    onClose();
    setIsCheckoutOpen(true);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            aria-label="Shopping bag"
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#13131a] border-l border-[#272732] flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#272732] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#ff6200]" />
                <h2 className="text-base font-extrabold uppercase tracking-[0.16em] text-white">
                  Your Bag
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-[#1c1c24] border border-[#272732] text-xs font-bold text-[#8a8f9d]">
                  {items.reduce((acc, i) => acc + i.quantity, 0)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to="/cart"
                  onClick={onClose}
                  className="text-[11px] font-semibold text-[#8a8f9d] hover:text-white underline underline-offset-4 mr-1"
                >
                  Full Bag
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close bag"
                  className="w-8 h-8 rounded-full bg-[#1c1c24] border border-[#272732] flex items-center justify-center text-[#8a8f9d] hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Complimentary Shipping Meter */}
            <div className="px-6 py-3 bg-[#0a0a0e]/60 border-b border-[#272732]">
              <div className="flex items-center justify-between text-[11px] mb-1.5">
                <span className="text-[#8a8f9d]">
                  {subtotal >= FREE_SHIPPING_THRESHOLD
                    ? 'Complimentary express courier unlocked'
                    : `Add ${formatPrice(
                        FREE_SHIPPING_THRESHOLD - subtotal,
                        currency
                      )} for complimentary express shipping`}
                </span>
                <span className="font-bold text-[#ff6200]">
                  {Math.round(freeShippingProgress)}%
                </span>
              </div>
              <div className="h-1 w-full rounded-full bg-[#272732] overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${freeShippingProgress}%` }}
                  transition={{ duration: 0.35 }}
                  className="h-full rounded-full bg-gradient-to-r from-[#ff6200] to-[#f97316]"
                />
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#1c1c24] border border-[#272732] flex items-center justify-center">
                    <ShoppingBag className="w-6 h-6 text-[#8a8f9d]" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-white">
                      Your bag is empty
                    </p>
                    <p className="text-xs text-[#8a8f9d] max-w-[230px]">
                      Select pieces from the FW26 collection using the orange bag button on any card.
                    </p>
                  </div>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.div
                      key={`${item.product.id}-${item.size}`}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 40 }}
                      transition={{ duration: 0.2 }}
                      className="flex gap-4 p-3.5 rounded-2xl bg-[#1c1c24] border border-[#272732]"
                    >
                      <div className="w-20 h-24 rounded-xl bg-[#13131a] border border-[#272732] overflow-hidden shrink-0 flex items-center justify-center p-1.5">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-full h-full object-contain"
                        />
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-white truncate">
                              {item.product.name}
                            </h4>
                            <p className="text-[11px] text-[#8a8f9d] truncate">
                              {item.product.category}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.product.id, item.size)}
                            aria-label={`Remove ${item.product.name}`}
                            className="text-[#8a8f9d] hover:text-rose-400 transition-colors p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5 my-2">
                          <span className="text-[10px] uppercase tracking-wider text-[#8a8f9d] mr-1">
                            Size:
                          </span>
                          {item.product.sizes.map((sz) => (
                            <button
                              key={sz}
                              type="button"
                              onClick={() =>
                                onUpdateSize(item.product.id, item.size, sz)
                              }
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors cursor-pointer ${
                                item.size === sz
                                  ? 'bg-[#ff6200] text-white'
                                  : 'bg-[#13131a] text-[#8a8f9d] hover:text-white border border-[#272732]'
                              }`}
                            >
                              {sz}
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="inline-flex items-center rounded-lg bg-[#13131a] border border-[#272732]">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(
                                  item.product.id,
                                  item.size,
                                  item.quantity - 1
                                )
                              }
                              aria-label="Decrease quantity"
                              className="p-1.5 text-[#8a8f9d] hover:text-white cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs font-bold text-white tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(
                                  item.product.id,
                                  item.size,
                                  item.quantity + 1
                                )
                              }
                              aria-label="Increase quantity"
                              className="p-1.5 text-[#8a8f9d] hover:text-white cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="text-sm font-extrabold text-white tabular-nums">
                            {formatPrice(
                              item.product.price * item.quantity,
                              currency
                            )}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Footer Totals & Checkout Trigger */}
            {items.length > 0 && (
              <div className="p-6 border-t border-[#272732] bg-[#0a0a0e]/85 space-y-4">
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-[#8a8f9d]">
                    <span>Subtotal</span>
                    <span className="font-semibold text-white tabular-nums">
                      {formatPrice(subtotal, currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#8a8f9d]">
                    <span>Estimated Tax (8.5%)</span>
                    <span className="font-semibold text-white tabular-nums">
                      {formatPrice(tax, currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#8a8f9d]">
                    <span>Express Courier</span>
                    <span className="font-semibold text-white tabular-nums">
                      {shipping === 0
                        ? 'Complimentary'
                        : formatPrice(shipping, currency)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#272732] flex items-center justify-between">
                    <span className="text-sm font-bold text-white uppercase tracking-wider">
                      Total
                    </span>
                    <span className="text-lg font-extrabold text-[#ff6200] tabular-nums">
                      {formatPrice(total, currency)}
                    </span>
                  </div>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleOpenManualCheckout}
                  className="w-full py-3.5 px-6 rounded-2xl bg-[#ff6200] hover:bg-[#f97316] text-white font-bold text-xs uppercase tracking-[0.18em] flex items-center justify-center gap-2.5 shadow-[0_8px_24px_rgba(255,98,0,0.4)] transition-colors cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>CHECKOUT</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
