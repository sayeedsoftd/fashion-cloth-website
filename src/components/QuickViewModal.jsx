import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Heart, ShoppingBag, ShieldCheck } from 'lucide-react';
import { COLOR_PALETTE } from '../data/products';
import { formatPrice } from '../utils/currency';

export default function QuickViewModal({
  product,
  onClose,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  currency,
}) {
  const [selectedSize, setSelectedSize] = useState('M');

  useEffect(() => {
    if (product) {
      setSelectedSize(
        product.sizes.includes('M') ? 'M' : product.sizes[0]
      );
    }
  }, [product]);

  return (
    <AnimatePresence>
      {product && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md"
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.22 }}
              className="pointer-events-auto relative w-full max-w-2xl rounded-3xl bg-[#13131a] border border-[#272732] overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2"
            >
              <button
                type="button"
                onClick={onClose}
                aria-label="Close quick view"
                className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-[#1c1c24] border border-[#272732] flex items-center justify-center text-[#8a8f9d] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Left Visual */}
              <div className="bg-[#1c1c24] p-8 flex items-center justify-center aspect-square md:aspect-auto">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full max-h-80 object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.7)]"
                />
              </div>

              {/* Right Details */}
              <div className="p-6 sm:p-7 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#ff6200]">
                      {product.collection} · {product.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-white">
                      <Star className="w-3 h-3 fill-[#ff6200] text-[#ff6200]" />
                      {product.rating.toFixed(1)}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-xl font-extrabold text-white">
                      {product.name}
                    </h2>
                    <p className="text-xs text-[#8a8f9d] mt-1">
                      {product.subLabel}
                    </p>
                  </div>

                  <div className="flex items-baseline gap-2.5">
                    <span className="text-2xl font-extrabold text-white">
                      {formatPrice(product.price, currency)}
                    </span>
                    {product.originalPrice && (
                      <span className="text-sm text-[#8a8f9d] line-through">
                        {formatPrice(product.originalPrice, currency)}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-[#8a8f9d] leading-relaxed">
                    {product.lookbookNote}. Engineered in limited studio quantities with reinforced seam construction.
                  </p>

                  {/* Colors */}
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-[11px] uppercase tracking-wider text-[#8a8f9d]">
                      Colorways:
                    </span>
                    {product.colors.map((c) => {
                      const found = COLOR_PALETTE.find((p) => p.name === c);
                      return (
                        <span
                          key={c}
                          title={c}
                          className="w-4 h-4 rounded-full border border-[#3a3a4a]"
                          style={{ backgroundColor: found ? found.hex : '#333' }}
                        />
                      );
                    })}
                  </div>

                  {/* Size selector */}
                  <div className="space-y-2 pt-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#8a8f9d]">
                      Select Size
                    </p>
                    <div className="grid grid-cols-4 gap-2">
                      {product.sizes.map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            selectedSize === size
                              ? 'bg-[#ff6200] border-[#ff6200] text-white'
                              : 'bg-[#1c1c24] border-[#272732] text-[#8a8f9d] hover:text-white'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        onAddToCart(product, selectedSize);
                        onClose();
                      }}
                      className="flex-1 py-3 px-4 rounded-2xl bg-[#ff6200] hover:bg-[#f97316] text-white font-bold text-xs uppercase tracking-[0.16em] flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(255,98,0,0.4)] transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Add to Bag
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product.id)}
                      aria-label="Toggle wishlist"
                      className="w-12 rounded-2xl bg-[#1c1c24] border border-[#272732] hover:border-[#ff6200] flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Heart
                        className={`w-4.5 h-4.5 ${
                          isWishlisted
                            ? 'fill-[#ff6200] text-[#ff6200]'
                            : 'text-[#8a8f9d]'
                        }`}
                      />
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-[#8a8f9d]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#ff6200]" />
                    <span>Authenticity serialized · 14-day atelier returns</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
