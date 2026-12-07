import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import ProtectedAdminRoute from './components/auth/ProtectedAdminRoute';
import AdminLayout from './components/admin/AdminLayout';
import ManualCheckoutModal from './components/ManualCheckoutModal';

import StorefrontPage from './pages/store/StorefrontPage';
import ProductDetailPage from './pages/store/ProductDetailPage';
import CartPage from './pages/store/CartPage';
import CheckoutPage from './pages/store/CheckoutPage';

import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminOverview from './pages/admin/AdminOverview';
import AdminOrders from './pages/admin/AdminOrders';
import ProductInventory from './pages/admin/ProductInventory';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminSettings from './pages/admin/AdminSettings';

export default function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <BrowserRouter>
          <ManualCheckoutModal />
          <Routes>
            {/* Public Customer Storefront Routes */}
            <Route
              path="/"
              element={<StorefrontPage initialTab="New Arrivals" />}
            />
            <Route
              path="/shop"
              element={<StorefrontPage initialTab="Shop" />}
            />
            <Route path="/product/:id" element={<ProductDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />

            {/* Admin Auth Route */}
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* Protected Admin Portal Routes */}
            <Route path="/admin" element={<ProtectedAdminRoute />}>
              <Route element={<AdminLayout />}>
                <Route index element={<AdminOverview />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="inventory" element={<ProductInventory />} />
                <Route path="analytics" element={<AdminAnalytics />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </StoreProvider>
    </AuthProvider>
  );
}
