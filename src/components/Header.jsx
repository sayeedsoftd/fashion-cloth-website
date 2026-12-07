import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Heart,
  ShoppingBag,
  Globe,
  X,
  ChevronDown,
  Shield,
  PackageSearch,
} from 'lucide-react';
import { NAV_TABS } from '../data/products';
import { CURRENCIES, LANGUAGES } from '../utils/currency';
import { useAuth } from '../context/AuthContext';
import OrderTrackerModal from './OrderTrackerModal';

export default function Header({
  activeTab,
  onTabChange,
  searchQuery = '',
  onSearchChange,
  currency,
  onCurrencyChange,
  language,
  onLanguageChange,
  wishlistCount,
  showWishlistOnly = false,
  onToggleWishlistView,
  cartCount,
  onOpenCart,
  showSearch = true,
}) {
  const [showLocaleMenu, setShowLocaleMenu] = useState(false);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const { isAdmin } = useAuth();

  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-[#0a0a0e]/80 backdrop-blur-xl border-b border-[#272732]">
      <div className="max-w-[1440px] mx-auto h-[72px] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Left: Brand Title */}
        <Link
          to="/"
          onClick={() => {
            onTabChange?.('New Arrivals');
            if (showWishlistOnly) onToggleWishlistView?.();
          }}
          className="flex items-center gap-2.5 group shrink-0"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff6200] shadow-[0_0_12px_rgba(255,98,0,0.85)] group-hover:scale-125 transition-transform" />
          <span className="text-xl sm:text-2xl font-extrabold tracking-[0.22em] text-white uppercase">
            STORE
          </span>
        </Link>

        {/* Center: Navigation Tabs with Animated Underline */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab && !showWishlistOnly;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  if (showWishlistOnly) onToggleWishlistView?.();
                  onTabChange?.(tab);
                }}
                className={`relative px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  isActive ? 'text-white' : 'text-[#8a8f9d] hover:text-white'
                }`}
              >
                {tab}
                {isActive && (
                  <motion.span
                    layoutId="header-nav-underline"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute left-3.5 right-3.5 -bottom-[20px] h-[2px] bg-[#ff6200] shadow-[0_0_10px_rgba(255,98,0,0.8)]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Quick Search, Currency/Lang, Admin Portal, Wishlist, Cart */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {showSearch && (
            <div className="relative hidden sm:flex items-center">
              <Search className="w-3.5 h-3.5 text-[#8a8f9d] absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder="Search archive..."
                aria-label="Search products"
                className="w-32 lg:w-44 bg-[#13131a] border border-[#272732] focus:border-[#ff6200] rounded-full pl-8 pr-7 py-1.5 text-xs text-white placeholder:text-[#8a8f9d] outline-none transition-all focus:w-44 lg:focus:w-52"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange?.('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 text-[#8a8f9d] hover:text-white cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          )}

          {/* Currency / Language Selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowLocaleMenu((prev) => !prev)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#13131a] border border-[#272732] hover:border-[#3c3c4c] text-[11px] font-semibold tracking-wider text-[#8a8f9d] hover:text-white transition-colors cursor-pointer"
              aria-label="Select currency and language"
            >
              <Globe className="w-3.5 h-3.5 text-[#ff6200]" />
              <span className="hidden lg:inline">{language} /</span>
              <span className="text-white">{currency}</span>
              <ChevronDown className="w-3 h-3" />
            </button>

            <AnimatePresence>
              {showLocaleMenu && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowLocaleMenu(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-48 p-3 rounded-2xl bg-[#13131a] border border-[#272732] shadow-2xl z-50 space-y-3"
                  >
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[#8a8f9d] mb-1.5 font-semibold">
                        Currency
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {Object.keys(CURRENCIES).map((code) => (
                          <button
                            key={code}
                            type="button"
                            onClick={() => {
                              onCurrencyChange(code);
                              setShowLocaleMenu(false);
                            }}
                            className={`px-2 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                              currency === code
                                ? 'bg-[#ff6200] text-white'
                                : 'bg-[#1c1c24] text-[#8a8f9d] hover:text-white'
                            }`}
                          >
                            {CURRENCIES[code].symbol} {code}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="border-t border-[#272732] pt-2.5">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[#8a8f9d] mb-1.5 font-semibold">
                        Language
                      </p>
                      <div className="flex gap-1.5">
                        {LANGUAGES.map((lang) => (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => {
                              onLanguageChange(lang);
                              setShowLocaleMenu(false);
                            }}
                            className={`flex-1 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                              language === lang
                                ? 'bg-white text-[#0a0a0e]'
                                : 'bg-[#1c1c24] text-[#8a8f9d] hover:text-white'
                            }`}
                          >
                            {lang}
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* Track Order Button */}
          <button
            type="button"
            onClick={() => setIsTrackerOpen(true)}
            title="Track Order"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#13131a] border border-[#272732] hover:border-[#ff6200]/70 text-[11px] font-semibold uppercase tracking-wider text-[#8a8f9d] hover:text-white transition-colors cursor-pointer"
          >
            <PackageSearch className="w-3.5 h-3.5 text-[#ff6200]" />
            <span className="hidden xl:inline">Track</span>
          </button>

          {/* Admin Portal Link */}
          <Link
            to={isAdmin ? '/admin' : '/admin/login'}
            title="Admin Portal"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#13131a] border border-[#272732] hover:border-[#ff6200]/70 text-[11px] font-semibold uppercase tracking-wider text-[#8a8f9d] hover:text-white transition-colors"
          >
            <Shield className="w-3.5 h-3.5 text-[#ff6200]" />
            <span className="hidden xl:inline">Admin</span>
          </Link>

          {/* Wishlist Toggle with Badge Count */}
          {onToggleWishlistView ? (
            <button
              type="button"
              onClick={onToggleWishlistView}
              aria-label="Toggle wishlist view"
              className={`relative p-2 rounded-full border transition-all cursor-pointer ${
                showWishlistOnly
                  ? 'bg-[#ff6200]/15 border-[#ff6200] text-[#ff6200]'
                  : 'bg-[#13131a] border-[#272732] text-[#8a8f9d] hover:text-white hover:border-[#3c3c4c]'
              }`}
            >
              <Heart
                className={`w-4 h-4 ${
                  showWishlistOnly || wishlistCount > 0
                    ? 'fill-[#ff6200] text-[#ff6200]'
                    : ''
                }`}
              />
              {wishlistCount > 0 && (
                <motion.span
                  key={wishlistCount}
                  initial={{ scale: 0.6 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ff6200] text-white text-[10px] font-bold flex items-center justify-center shadow-[0_0_8px_rgba(255,98,0,0.65)]"
                >
                  {wishlistCount}
                </motion.span>
              )}
            </button>
          ) : (
            <Link
              to="/shop"
              aria-label="Saved wishlist"
              className="relative p-2 rounded-full bg-[#13131a] border border-[#272732] text-[#8a8f9d] hover:text-white"
            >
              <Heart
                className={`w-4 h-4 ${
                  wishlistCount > 0 ? 'fill-[#ff6200] text-[#ff6200]' : ''
                }`}
              />
              {wishlistCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ff6200] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>
          )}

          {/* Cart Slide-Over Trigger */}
          <button
            type="button"
            onClick={onOpenCart}
            aria-label="Open shopping bag"
            className="relative flex items-center gap-2 pl-3 pr-3.5 py-2 rounded-full bg-[#1c1c24] border border-[#272732] hover:border-[#ff6200]/70 text-white transition-all cursor-pointer group"
          >
            <ShoppingBag className="w-4 h-4 text-[#ff6200] group-hover:scale-110 transition-transform" />
            <span className="text-xs font-semibold tracking-wider hidden sm:inline">
              BAG
            </span>
            <motion.span
              key={cartCount}
              initial={{ scale: 0.7 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 20 }}
              className="min-w-[20px] h-[20px] px-1.5 rounded-full bg-[#ff6200] text-white text-[11px] font-bold flex items-center justify-center"
            >
              {cartCount}
            </motion.span>
          </button>
        </div>
      </div>

      {/* Mobile Nav Strip */}
      <div className="md:hidden border-t border-[#272732]/70 px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto">
        <div className="flex items-center gap-2">
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab && !showWishlistOnly;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  if (showWishlistOnly) onToggleWishlistView?.();
                  onTabChange?.(tab);
                }}
                className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#ff6200] text-white'
                    : 'bg-[#13131a] text-[#8a8f9d] border border-[#272732]'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
        <Link
          to={isAdmin ? '/admin' : '/admin/login'}
          className="shrink-0 px-2.5 py-1 rounded-full bg-[#13131a] border border-[#272732] text-[10px] font-bold uppercase tracking-wider text-[#ff6200]"
        >
          Admin
        </Link>
      </div>
      <OrderTrackerModal
        isOpen={isTrackerOpen}
        onClose={() => setIsTrackerOpen(false)}
      />
    </header>
  );
}
