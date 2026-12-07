import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Star, ShoppingBag, Check } from 'lucide-react';
import { COLOR_PALETTE } from '../data/products';
import { formatPrice } from '../utils/currency';

export default function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onHoverProduct,
  onSelectProduct,
  currency,
}) {
  const [justAdded, setJustAdded] = useState(false);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  const handleQuickAdd = (e) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    const defaultSize = product.sizes.includes('M')
      ? 'M'
      : product.sizes[0];
    onAddToCart(product, defaultSize);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.25 }}
      onMouseEnter={() => onHoverProduct(product)}
      onMouseLeave={() => onHoverProduct(null)}
      onClick={() => onSelectProduct(product)}
      className="group relative rounded-3xl bg-[#1c1c24] border border-[#272732] hover:border-[#3d3d4d] transition-colors duration-300 overflow-visible flex flex-col cursor-pointer"
    >
      {/* Top Badges Row */}
      <div className="relative pt-4 px-4 flex items-center justify-between z-10">
        {/* Star Rating Pill */}
        <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#13131a]/90 border border-[#272732] text-xs font-semibold text-white">
          <Star className="w-3 h-3 fill-[#ff6200] text-[#ff6200]" />
          <span>{product.rating.toFixed(1)}</span>
        </div>

        {/* Right badges: Stock/Sale + Wishlist Heart */}
        <div className="flex items-center gap-2">
          {isOutOfStock ? (
            <span className="px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/40 text-[10px] font-bold uppercase tracking-wider text-rose-400">
              Sold Out
            </span>
          ) : isLowStock ? (
            <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-[10px] font-bold uppercase tracking-wider text-amber-300">
              {product.stock} Left
            </span>
          ) : (
            product.isOnSale && (
              <span className="px-2 py-0.5 rounded-full bg-[#ff6200]/15 border border-[#ff6200]/40 text-[10px] font-bold uppercase tracking-wider text-[#ff6200]">
                Sale
              </span>
            )
          )}
          <motion.button
            type="button"
            whileTap={{ scale: 0.8 }}
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product.id);
            }}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className="w-8 h-8 rounded-full bg-[#13131a]/90 border border-[#272732] hover:border-[#ff6200]/60 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 transition-all ${
                isWishlisted
                  ? 'fill-[#ff6200] text-[#ff6200] scale-110'
                  : 'text-[#8a8f9d] group-hover:text-white'
              }`}
            />
          </motion.button>
        </div>
      </div>

      {/* Floating Cutout Product Image */}
      <div className="relative aspect-[4/4.3] w-full px-5 pt-2 pb-1 flex items-center justify-center overflow-hidden">
        <motion.img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className={`w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.08] group-hover:-translate-y-1.5 drop-shadow-[0_18px_24px_rgba(0,0,0,0.65)] ${
            isOutOfStock ? 'opacity-50 grayscale' : ''
          }`}
        />
      </div>

      {/* Product Details + Signature Cutout Action Area */}
      <div className="relative px-5 pb-5 pt-2 pr-16 mt-auto">
        <div className="flex items-center gap-1.5 mb-2">
          {product.colors.map((colorName) => {
            const found = COLOR_PALETTE.find((c) => c.name === colorName);
            return (
              <span
                key={colorName}
                title={colorName}
                className="w-2.5 h-2.5 rounded-full border border-[#3a3a48]"
                style={{ backgroundColor: found ? found.hex : '#333' }}
              />
            );
          })}
          <span className="text-[10px] uppercase tracking-[0.14em] text-[#8a8f9d] ml-1">
            {product.category}
          </span>
        </div>

        <h3 className="text-sm sm:text-[15px] font-bold text-white leading-snug group-hover:text-[#ff6200] transition-colors truncate">
          {product.name}
        </h3>
        <p className="text-xs text-[#8a8f9d] mt-0.5 truncate">
          {product.subLabel}
        </p>

        <div className="flex items-baseline gap-2 mt-3">
          <span className="text-base font-extrabold text-white tracking-tight">
            {formatPrice(product.price, currency)}
          </span>
          {product.originalPrice && (
            <span className="text-xs text-[#8a8f9d] line-through">
              {formatPrice(product.originalPrice, currency)}
            </span>
          )}
        </div>

        {/* Signature Bottom-Right Curved Semicircular Cutout Accent Button */}
        <div className="absolute bottom-0 right-0 w-16 h-16 bg-[#0a0a0e] rounded-tl-[28px] flex items-center justify-center pl-1.5 pt-1.5">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-5 right-0 w-5 h-5 rounded-br-[20px] shadow-[6px_6px_0_0_#0a0a0e]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 -left-5 w-5 h-5 rounded-br-[20px] shadow-[6px_6px_0_0_#0a0a0e]"
          />

          <motion.button
            type="button"
            disabled={isOutOfStock}
            whileHover={isOutOfStock ? {} : { scale: 1.07 }}
            whileTap={isOutOfStock ? {} : { scale: 0.9 }}
            onClick={handleQuickAdd}
            aria-label={
              isOutOfStock
                ? `${product.name} is out of stock`
                : `Add ${product.name} to bag`
            }
            className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
              isOutOfStock
                ? 'bg-[#272732] text-[#8a8f9d] cursor-not-allowed'
                : justAdded
                ? 'bg-emerald-500 text-white shadow-[0_6px_20px_rgba(16,185,129,0.45)] cursor-pointer'
                : 'bg-[#ff6200] hover:bg-[#f97316] text-white shadow-[0_6px_20px_rgba(255,98,0,0.45)] cursor-pointer'
            }`}
          >
            <AnimatePresence mode="wait">
              {justAdded ? (
                <motion.span
                  key="added"
                  initial={{ scale: 0.4, rotate: -25 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  <Check className="w-5 h-5 stroke-[2.75]" />
                </motion.span>
              ) : (
                <motion.span
                  key="bag"
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <ShoppingBag className="w-4.5 h-4.5 stroke-[2.25]" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          <AnimatePresence>
            {justAdded && (
              <motion.span
                initial={{ opacity: 0, y: 6, scale: 0.85 }}
                animate={{ opacity: 1, y: -38, scale: 1 }}
                exit={{ opacity: 0, y: -48 }}
                transition={{ duration: 0.25 }}
                className="pointer-events-none absolute right-2 top-0 px-2 py-0.5 rounded-full bg-emerald-500 text-[#0a0a0e] text-[10px] font-extrabold uppercase tracking-wider whitespace-nowrap shadow-lg"
              >
                +1 Added
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.article>
  );
}
