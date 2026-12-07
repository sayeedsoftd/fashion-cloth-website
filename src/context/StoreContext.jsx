import { createContext, useContext, useEffect, useState } from 'react';
import { PRODUCTS } from '../data/products';

const STORE_STORAGE_KEY = 'store_atelier_state_v3';
export const TAX_RATE = 0.085;
export const FREE_SHIPPING_THRESHOLD = 500;
export const STANDARD_SHIPPING_FEE = 25;

export const DEFAULT_PAYMENT_SETTINGS = {
  bKash: {
    accountType: 'Merchant',
    accountNumber: '01711-000842',
    instructions:
      'Open bKash App -> Select Make Payment (or Send Money for Personal) -> Enter the account number -> Use your Name as reference and copy the TrxID.',
  },
  Nagad: {
    accountType: 'Merchant',
    accountNumber: '01811-000842',
    instructions:
      'Open Nagad App -> Select Merchant Pay / Send Money -> Enter the account number -> Save the Transaction ID (TrxID) after confirmation.',
  },
  bankTransfer: {
    bankName: 'BRAC Bank PLC',
    accountHolderName: 'STORE ATELIER LTD.',
    accountNumber: '1501204892310001',
    branch: 'Gulshan Avenue, Dhaka',
    routingNumber: '060261726',
  },
};

export function getStockStatus(stock) {
  if (stock <= 0) return 'Out of Stock';
  if (stock <= 5) return 'Low Stock';
  return 'In Stock';
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        products: Array.isArray(parsed.products) ? parsed.products : PRODUCTS,
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        wishlistIds: Array.isArray(parsed.wishlistIds)
          ? parsed.wishlistIds
          : ['str-01', 'str-05'],
        cartItems: Array.isArray(parsed.cartItems)
          ? parsed.cartItems
          : [{ productId: PRODUCTS[0].id, size: 'M', quantity: 1 }],
        notifications: Array.isArray(parsed.notifications)
          ? parsed.notifications
          : [],
        paymentSettings: parsed.paymentSettings
          ? {
              bKash: {
                ...DEFAULT_PAYMENT_SETTINGS.bKash,
                ...parsed.paymentSettings.bKash,
              },
              Nagad: {
                ...DEFAULT_PAYMENT_SETTINGS.Nagad,
                ...parsed.paymentSettings.Nagad,
              },
              bankTransfer: {
                ...DEFAULT_PAYMENT_SETTINGS.bankTransfer,
                ...parsed.paymentSettings.bankTransfer,
              },
            }
          : DEFAULT_PAYMENT_SETTINGS,
      };
    }
  } catch {
    // Fall back to clean defaults
  }

  return {
    products: PRODUCTS,
    orders: [],
    wishlistIds: ['str-01', 'str-05'],
    cartItems: [{ productId: PRODUCTS[0].id, size: 'M', quantity: 1 }],
    notifications: [],
    paymentSettings: DEFAULT_PAYMENT_SETTINGS,
  };
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const initial = loadInitialState();

  const [products, setProducts] = useState(initial.products);
  const [orders, setOrders] = useState(initial.orders);
  const [wishlistIds, setWishlistIds] = useState(initial.wishlistIds);
  const [rawCartItems, setRawCartItems] = useState(initial.cartItems);
  const [notifications, setNotifications] = useState(initial.notifications);
  const [paymentSettings, setPaymentSettings] = useState(
    initial.paymentSettings
  );

  const [currency, setCurrency] = useState('USD');
  const [language, setLanguage] = useState('EN');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Persist shared state in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORE_STORAGE_KEY,
        JSON.stringify({
          products,
          orders,
          wishlistIds,
          cartItems: rawCartItems,
          notifications,
          paymentSettings,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    products,
    orders,
    wishlistIds,
    rawCartItems,
    notifications,
    paymentSettings,
  ]);

  // Real-time cross-tab synchronization between Storefront and Admin Portal
  useEffect(() => {
    const handleStorageSync = (e) => {
      if (e.key !== STORE_STORAGE_KEY || !e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue);
        if (Array.isArray(parsed.products)) setProducts(parsed.products);
        if (Array.isArray(parsed.orders)) setOrders(parsed.orders);
        if (Array.isArray(parsed.wishlistIds)) setWishlistIds(parsed.wishlistIds);
        if (Array.isArray(parsed.cartItems)) setRawCartItems(parsed.cartItems);
        if (Array.isArray(parsed.notifications)) {
          setNotifications(parsed.notifications);
        }
        if (parsed.paymentSettings) {
          setPaymentSettings(parsed.paymentSettings);
        }
      } catch {
        // Ignore malformed storage payload
      }
    };

    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  // Hydrate cart items with live product objects from catalog
  const cartItems = rawCartItems
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      if (!product) return null;
      return {
        product,
        size: entry.size,
        quantity: entry.quantity,
      };
    })
    .filter(Boolean);

  const toggleWishlist = (productId) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const addToCart = (product, size = 'M', quantity = 1) => {
    if (product.stock <= 0) return false;
    setRawCartItems((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product.id && item.size === size
      );
      if (idx > -1) {
        return prev.map((item, i) =>
          i === idx
            ? {
                ...item,
                quantity: Math.min(
                  item.quantity + quantity,
                  Math.max(product.stock, 1)
                ),
              }
            : item
        );
      }
      return [...prev, { productId: product.id, size, quantity }];
    });
    return true;
  };

  const updateCartQuantity = (productId, size, nextQty) => {
    if (nextQty <= 0) {
      removeCartItem(productId, size);
      return;
    }
    const prod = products.find((p) => p.id === productId);
    const maxAllowed = prod ? Math.max(prod.stock, 1) : 99;
    setRawCartItems((prev) =>
      prev.map((item) =>
        item.productId === productId && item.size === size
          ? { ...item, quantity: Math.min(nextQty, maxAllowed) }
          : item
      )
    );
  };

  const updateCartSize = (productId, currentSize, nextSize) => {
    if (currentSize === nextSize) return;
    setRawCartItems((prev) => {
      const target = prev.find(
        (i) => i.productId === productId && i.size === currentSize
      );
      if (!target) return prev;
      const duplicate = prev.find(
        (i) => i.productId === productId && i.size === nextSize
      );
      if (duplicate) {
        return prev
          .filter((i) => !(i.productId === productId && i.size === currentSize))
          .map((i) =>
            i.productId === productId && i.size === nextSize
              ? { ...i, quantity: i.quantity + target.quantity }
              : i
          );
      }
      return prev.map((i) =>
        i.productId === productId && i.size === currentSize
          ? { ...i, size: nextSize }
          : i
      );
    });
  };

  const removeCartItem = (productId, size) => {
    setRawCartItems((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.size === size)
      )
    );
  };

  const clearCart = () => setRawCartItems([]);

  // Manual Payment Verification Order Submission
  const submitOrder = ({
    customerName,
    customerPhone,
    customerEmail = '',
    deliveryAddress,
    paymentMethod,
    senderInfo,
    transactionId,
  }) => {
    if (cartItems.length === 0) return null;

    const subtotal = cartItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
    const tax = Number((subtotal * TAX_RATE).toFixed(2));
    const shipping =
      subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
    const total = Number((subtotal + tax + shipping).toFixed(2));

    const timestamp = new Date().toISOString();
    const orderId = `ORD-${Date.now()}`;

    const newOrder = {
      id: orderId,
      customer: {
        name: customerName.trim(),
        phone: customerPhone.trim(),
        email: customerEmail.trim(),
        address: deliveryAddress.trim(),
      },
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim(),
      shippingAddress: deliveryAddress.trim(),
      items: cartItems.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        image: item.product.image,
        size: item.size,
        quantity: item.quantity,
        unitPrice: item.product.price,
      })),
      subtotal,
      tax,
      shipping,
      total,
      paymentMethod,
      senderInfo: senderInfo.trim(),
      transactionId: transactionId.trim(),
      status: 'Pending Approval',
      fulfillmentStatus: 'Pending Approval',
      paymentStatus: 'Pending Verification',
      timestamp,
      createdAt: timestamp,
    };

    // Decrement product inventory in sync
    setProducts((prev) =>
      prev.map((prod) => {
        const totalOrdered = cartItems
          .filter((ci) => ci.product.id === prod.id)
          .reduce((acc, ci) => acc + ci.quantity, 0);
        if (totalOrdered === 0) return prod;
        return {
          ...prod,
          stock: Math.max(0, prod.stock - totalOrdered),
          popularity: prod.popularity + totalOrdered,
        };
      })
    );

    setOrders((prev) => [newOrder, ...prev]);

    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        orderId: newOrder.id,
        title: `Verify Payment · ${newOrder.id}`,
        message: `${newOrder.customerName} (${paymentMethod}) TrxID: ${newOrder.transactionId}`,
        createdAt: timestamp,
        read: false,
      },
      ...prev,
    ]);

    clearCart();
    return newOrder;
  };

  // Admin Manual Verification Actions
  const approveOrder = (orderId) => {
    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === orderId
          ? {
              ...ord,
              status: 'Confirmed / Processing',
              fulfillmentStatus: 'Confirmed / Processing',
              paymentStatus: 'Paid',
            }
          : ord
      )
    );
  };

  const rejectOrder = (orderId) => {
    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === orderId
          ? {
              ...ord,
              status: 'Payment Failed / Rejected',
              fulfillmentStatus: 'Payment Failed / Rejected',
              paymentStatus: 'Failed',
            }
          : ord
      )
    );
  };

  const updateOrderStatus = (orderId, nextStatus) => {
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id !== orderId) return ord;
        const paymentStatus =
          nextStatus === 'Payment Failed / Rejected'
            ? 'Failed'
            : nextStatus === 'Pending Approval'
            ? 'Pending Verification'
            : 'Paid';
        return {
          ...ord,
          status: nextStatus,
          fulfillmentStatus: nextStatus,
          paymentStatus,
        };
      })
    );
  };

  // Permanent Order Deletion -> purges order across state, notifications & localStorage
  const deleteOrderPermanently = (orderId) => {
    setOrders((prev) => {
      const nextOrders = prev.filter((order) => order.id !== orderId);
      try {
        const raw = localStorage.getItem(STORE_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        localStorage.setItem(
          STORE_STORAGE_KEY,
          JSON.stringify({
            ...parsed,
            products,
            orders: nextOrders,
            wishlistIds,
            cartItems: rawCartItems,
            notifications: notifications.filter((n) => n.orderId !== orderId),
            paymentSettings,
          })
        );
      } catch {
        // Ignore storage errors
      }
      return nextOrders;
    });

    setNotifications((prev) => prev.filter((n) => n.orderId !== orderId));
  };

  // Admin Payment Settings Update
  const updatePaymentSettings = (nextSettings) => {
    setPaymentSettings(nextSettings);
  };

  // Admin Inventory actions -> instantly reflected on /shop and New Arrivals
  const addProduct = (newProductData) => {
    const uniqueSuffix =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().slice(0, 8)
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const id = `str-${uniqueSuffix}`;
    const skuPrefix = newProductData.category
      .slice(0, 3)
      .toUpperCase()
      .replace(/\s/g, '');
    const notes =
      newProductData.description?.trim() || newProductData.lookbookNote?.trim();

    const product = {
      id,
      sku: `STR-${skuPrefix}-${Math.floor(10 + Math.random() * 89)}`,
      name: newProductData.name.trim(),
      subLabel: notes || 'FW26 Studio Release · Limited Edition',
      description:
        notes ||
        'Crafted in limited studio quantities with architectural tailoring.',
      category: newProductData.category,
      price: Number(newProductData.price),
      originalPrice: null,
      stock: Number(newProductData.stock),
      rating: 4.9,
      popularity: 100,
      isNewArrival: true,
      isOnSale: false,
      collection: newProductData.collection || 'Atelier',
      sizes:
        newProductData.sizes && newProductData.sizes.length > 0
          ? newProductData.sizes
          : ['S', 'M', 'L', 'XL'],
      colors: ['Obsidian', 'Charcoal'],
      image: newProductData.image?.trim() || '/images/jacket-obsidian.jpg',
      lookbookNote:
        notes ||
        'Atelier edition crafted for architectural monochrome layering',
    };
    setProducts((prev) => [product, ...prev]);
    return product;
  };

  const updateProduct = (productId, updates) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, ...updates } : p))
    );
  };

  const deleteProduct = (productId) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setRawCartItems((prev) => prev.filter((c) => c.productId !== productId));
    setWishlistIds((prev) => prev.filter((id) => id !== productId));
  };

  const markNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        orders,
        wishlistIds,
        cartItems,
        notifications,
        paymentSettings,
        currency,
        setCurrency,
        language,
        setLanguage,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        toggleWishlist,
        addToCart,
        updateCartQuantity,
        updateCartSize,
        removeCartItem,
        clearCart,
        submitOrder,
        approveOrder,
        rejectOrder,
        updateOrderStatus,
        deleteOrderPermanently,
        updatePaymentSettings,
        addProduct,
        updateProduct,
        deleteProduct,
        markNotificationsRead,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside a StoreProvider');
  }
  return ctx;
}
