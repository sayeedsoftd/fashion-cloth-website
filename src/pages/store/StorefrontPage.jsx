import { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Search } from 'lucide-react';
import { CATEGORIES } from '../../data/products';
import { useStore } from '../../context/StoreContext';
import Header from '../../components/Header';
import Sidebar from '../../components/Sidebar';
import ProductGrid from '../../components/ProductGrid';
import CartDrawer from '../../components/CartDrawer';

const DEFAULT_PRICE_RANGE = [50, 1000];

export default function StorefrontPage({ initialTab = 'New Arrivals' }) {
  const navigate = useNavigate();
  const {
    products,
    wishlistIds,
    cartItems,
    currency,
    setCurrency,
    language,
    setLanguage,
    isCartOpen,
    setIsCartOpen,
    toggleWishlist,
    addToCart,
    updateCartQuantity,
    updateCartSize,
    removeCartItem,
  } = useStore();

  const [activeTab, setActiveTab] = useState(initialTab);
  const [activeCollection, setActiveCollection] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const [selectedCategories, setSelectedCategories] = useState([]);
  const [priceRange, setPriceRange] = useState(DEFAULT_PRICE_RANGE);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [sortBy, setSortBy] = useState('popularity');
  const [showWishlistOnly, setShowWishlistOnly] = useState(false);

  const [hoveredProduct, setHoveredProduct] = useState(null);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const toggleItemInList = (setter, value) => {
    setter((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value]
    );
  };

  const handleResetFilters = () => {
    setSelectedCategories([]);
    setPriceRange(DEFAULT_PRICE_RANGE);
    setSelectedSizes([]);
    setSelectedColors([]);
    setSearchQuery('');
    setActiveCollection('All');
    setShowWishlistOnly(false);
  };

  const tabScopedProducts = useMemo(() => {
    if (showWishlistOnly) {
      return products.filter((p) => wishlistIds.includes(p.id));
    }
    if (activeTab === 'New Arrivals') {
      return products.filter((p) => p.isNewArrival);
    }
    if (activeTab === 'Sale') {
      return products.filter((p) => p.isOnSale);
    }
    if (activeTab === 'Collections' && activeCollection !== 'All') {
      return products.filter((p) => p.collection === activeCollection);
    }
    return products;
  }, [products, activeTab, activeCollection, showWishlistOnly, wishlistIds]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    CATEGORIES.forEach((cat) => {
      counts[cat] = tabScopedProducts.filter((p) => p.category === cat).length;
    });
    return counts;
  }, [tabScopedProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = tabScopedProducts.filter((p) => {
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(p.category)
      ) {
        return false;
      }
      if (p.price < priceRange[0] || p.price > priceRange[1]) {
        return false;
      }
      if (
        selectedSizes.length > 0 &&
        !selectedSizes.some((sz) => p.sizes.includes(sz))
      ) {
        return false;
      }
      if (
        selectedColors.length > 0 &&
        !selectedColors.some((col) => p.colors.includes(col))
      ) {
        return false;
      }
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.subLabel.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q) &&
        !p.collection.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return b.popularity - a.popularity;
    });
  }, [
    tabScopedProducts,
    selectedCategories,
    priceRange,
    selectedSizes,
    selectedColors,
    searchQuery,
    sortBy,
  ]);

  const activeFilterCount =
    selectedCategories.length +
    selectedSizes.length +
    selectedColors.length +
    (priceRange[0] !== DEFAULT_PRICE_RANGE[0] ||
    priceRange[1] !== DEFAULT_PRICE_RANGE[1]
      ? 1
      : 0) +
    (searchQuery.trim() ? 1 : 0);

  const previewProduct =
    activeFilterCount > 0 && filteredProducts.length > 0
      ? filteredProducts[0]
      : null;

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const sectionMeta = useMemo(() => {
    if (showWishlistOnly) {
      return { title: 'Saved Wishlist', subtitle: 'Curated Personal Archive' };
    }
    switch (activeTab) {
      case 'Shop':
        return { title: 'All Archive Pieces', subtitle: 'FW26 Complete Catalog' };
      case 'Collections':
        return {
          title: 'Capsule Collections',
          subtitle: 'Monolith · Kinetic · Atelier',
        };
      case 'Sale':
        return {
          title: 'Private Archive Sale',
          subtitle: 'Limited Seasonal Markdowns',
        };
      default:
        return { title: 'New Arrivals', subtitle: 'Drop 02 · Just Landed' };
    }
  }, [activeTab, showWishlistOnly]);

  const sidebarNode = (
    <Sidebar
      selectedCategories={selectedCategories}
      onToggleCategory={(cat) => toggleItemInList(setSelectedCategories, cat)}
      priceRange={priceRange}
      onPriceChange={setPriceRange}
      selectedSizes={selectedSizes}
      onToggleSize={(sz) => toggleItemInList(setSelectedSizes, sz)}
      selectedColors={selectedColors}
      onToggleColor={(col) => toggleItemInList(setSelectedColors, col)}
      onResetFilters={handleResetFilters}
      activeFilterCount={activeFilterCount}
      hoveredProduct={hoveredProduct}
      previewProduct={previewProduct}
      categoryCounts={categoryCounts}
      currency={currency}
    />
  );

  return (
    <div className="min-h-screen bg-[#0a0a0e] text-white selection:bg-[#ff6200] selection:text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[900px] h-[360px] bg-[#ff6200]/[0.05] blur-[140px] rounded-full"
      />

      <Header
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          if (tab !== 'Collections') setActiveCollection('All');
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        currency={currency}
        onCurrencyChange={setCurrency}
        language={language}
        onLanguageChange={setLanguage}
        wishlistCount={wishlistIds.length}
        showWishlistOnly={showWishlistOnly}
        onToggleWishlistView={() => setShowWishlistOnly((prev) => !prev)}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-32 md:pt-24 pb-20">
        <div className="sm:hidden mb-5 relative">
          <Search className="w-4 h-4 text-[#8a8f9d] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search outerwear, denim, hoodies..."
            className="w-full bg-[#13131a] border border-[#272732] focus:border-[#ff6200] rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-[#8a8f9d] outline-none"
          />
        </div>

        {activeTab === 'Collections' && !showWishlistOnly && (
          <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-1">
            {['All', 'Monolith', 'Kinetic', 'Atelier'].map((cap) => (
              <button
                key={cap}
                type="button"
                onClick={() => setActiveCollection(cap)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-[0.15em] border transition-colors cursor-pointer ${
                  activeCollection === cap
                    ? 'bg-[#ff6200] border-[#ff6200] text-white'
                    : 'bg-[#13131a] border-[#272732] text-[#8a8f9d] hover:text-white'
                }`}
              >
                {cap === 'All' ? 'All Capsules' : `${cap} Capsule`}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-7 items-start">
          <div className="hidden lg:block sticky top-24">{sidebarNode}</div>

          <ProductGrid
            title={sectionMeta.title}
            subtitle={sectionMeta.subtitle}
            products={filteredProducts}
            sortBy={sortBy}
            onSortChange={setSortBy}
            wishlistIds={wishlistIds}
            onToggleWishlist={toggleWishlist}
            onAddToCart={(prod, sz) => addToCart(prod, sz, 1)}
            onHoverProduct={setHoveredProduct}
            onSelectProduct={(prod) => navigate(`/product/${prod.id}`)}
            onOpenMobileFilters={() => setIsMobileFilterOpen(true)}
            onResetFilters={handleResetFilters}
            currency={currency}
          />
        </div>
      </main>

      <AnimatePresence>
        {isMobileFilterOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileFilterOpen(false)}
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed top-0 left-0 bottom-0 z-50 w-full max-w-xs bg-[#0a0a0e] border-r border-[#272732] p-4 overflow-y-auto lg:hidden"
            >
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#272732]">
                <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-white">
                  Filters & Lookbook
                </span>
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  aria-label="Close filters"
                  className="w-8 h-8 rounded-full bg-[#13131a] border border-[#272732] flex items-center justify-center text-[#8a8f9d] hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {sidebarNode}
            </motion.div>
          </>
        )}
      </AnimatePresence>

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
