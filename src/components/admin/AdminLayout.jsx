import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  BarChart3,
  Settings,
  LogOut,
  Bell,
  ExternalLink,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  CheckCheck,
  Plus,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import AddProductModal from './AddProductModal';

const ADMIN_NAV_LINKS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/inventory', label: 'Product Inventory', icon: Package },
  { to: '/admin/analytics', label: 'Customer Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { orders, notifications, markNotificationsRead, addProduct } = useStore();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const unreadCount = notifications.filter((n) => !n.read).length;
  const totalOrdersCount = orders.length;
  const pendingApprovalCount = orders.filter(
    (o) => (o.status || o.fulfillmentStatus) === 'Pending Approval'
  ).length;

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  const handlePublishFromHeader = (productData) => {
    addProduct(productData);
    setToastMessage('Product published successfully');
    setTimeout(() => setToastMessage(''), 3200);
  };

  const renderNavLinks = (isMobile = false) => (
    <nav className="flex-1 px-3 py-4 space-y-1.5">
      {ADMIN_NAV_LINKS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => isMobile && setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-[#ff6200]/15 text-white border border-[#ff6200]/50 shadow-[0_0_16px_rgba(255,98,0,0.12)]'
                  : 'text-[#8a8f9d] hover:text-white hover:bg-[#1c1c24] border border-transparent'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#ff6200]' : ''
                  }`}
                />
                {(!collapsed || isMobile) && (
                  <span className="truncate flex-1">{item.label}</span>
                )}
                {(!collapsed || isMobile) &&
                  item.label === 'Orders' &&
                  totalOrdersCount > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                        pendingApprovalCount > 0
                          ? 'bg-[#ff6200] text-white'
                          : 'bg-[#272732] text-[#8a8f9d]'
                      }`}
                    >
                      {totalOrdersCount}
                    </span>
                  )}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#0a0a0e] text-white flex">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-[#13131a] border-r border-[#272732] transition-all duration-200 sticky top-0 h-screen ${
          collapsed ? 'w-[76px]' : 'w-[256px]'
        }`}
      >
        <div className="h-[72px] px-4 border-b border-[#272732] flex items-center justify-between">
          <Link to="/admin" className="flex items-center gap-2.5 overflow-hidden">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff6200] shadow-[0_0_10px_rgba(255,98,0,0.85)] shrink-0" />
            {!collapsed && (
              <div className="flex items-baseline gap-1.5">
                <span className="text-base font-extrabold tracking-[0.2em] uppercase">
                  STORE
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#ff6200]">
                  Admin
                </span>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg text-[#8a8f9d] hover:text-white hover:bg-[#1c1c24] cursor-pointer"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {renderNavLinks(false)}

        <div className="p-3 border-t border-[#272732]">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-[#8a8f9d] hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed top-0 left-0 bottom-0 z-50 w-64 bg-[#13131a] border-r border-[#272732] flex flex-col lg:hidden"
            >
              <div className="h-[72px] px-4 border-b border-[#272732] flex items-center justify-between">
                <span className="text-base font-extrabold tracking-[0.2em] uppercase">
                  STORE <span className="text-[#ff6200] text-xs">Admin</span>
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 rounded-lg text-[#8a8f9d] hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderNavLinks(true)}
              <div className="p-3 border-t border-[#272732]">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-[#8a8f9d] hover:text-rose-400 hover:bg-rose-500/10"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Admin Header */}
        <header className="sticky top-0 z-30 h-[72px] bg-[#0a0a0e]/85 backdrop-blur-xl border-b border-[#272732] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded-xl bg-[#13131a] border border-[#272732] text-[#8a8f9d] hover:text-white"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="hidden sm:block">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#ff6200]">
                Atelier Control Center
              </p>
              <p className="text-xs text-[#8a8f9d]">
                Live inventory, RBAC & order orchestration
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Prominent Header Accent Trigger: + New Item */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#ff6200] hover:bg-[#f97316] text-xs font-bold uppercase tracking-[0.12em] text-white shadow-[0_4px_16px_rgba(255,98,0,0.4)] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.75]" />
              <span>New Item</span>
            </motion.button>

            {/* Live Store Preview Link */}
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#13131a] border border-[#272732] hover:border-[#ff6200]/70 text-xs font-semibold text-[#8a8f9d] hover:text-white transition-colors"
            >
              <span className="hidden sm:inline">Live Store</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#ff6200]" />
            </Link>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Order notifications"
                className="relative p-2 rounded-full bg-[#13131a] border border-[#272732] hover:border-[#3c3c4c] text-[#8a8f9d] hover:text-white cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ff6200] text-white text-[10px] font-bold flex items-center justify-center shadow-[0_0_8px_rgba(255,98,0,0.7)]">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setNotifOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      className="absolute right-0 mt-2 w-80 rounded-2xl bg-[#13131a] border border-[#272732] shadow-2xl z-50 overflow-hidden"
                    >
                      <div className="px-4 py-3 border-b border-[#272732] flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-white">
                          Incoming Orders
                        </span>
                        <button
                          type="button"
                          onClick={markNotificationsRead}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#ff6200] hover:underline cursor-pointer"
                        >
                          <CheckCheck className="w-3 h-3" />
                          Mark read
                        </button>
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-[#272732]">
                        {notifications.length === 0 ? (
                          <p className="p-4 text-xs text-[#8a8f9d] text-center">
                            No notifications yet.
                          </p>
                        ) : (
                          notifications.slice(0, 6).map((n) => (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => {
                                markNotificationsRead();
                                setNotifOpen(false);
                                navigate('/admin/orders');
                              }}
                              className={`w-full text-left p-3.5 hover:bg-[#1c1c24] transition-colors cursor-pointer ${
                                !n.read ? 'bg-[#ff6200]/[0.05]' : ''
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-white">
                                  {n.title}
                                </span>
                                {!n.read && (
                                  <span className="w-2 h-2 rounded-full bg-[#ff6200]" />
                                )}
                              </div>
                              <p className="text-[11px] text-[#8a8f9d] mt-0.5">
                                {n.message}
                              </p>
                            </button>
                          ))
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Admin Profile Pill */}
            <div className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-full bg-[#1c1c24] border border-[#272732]">
              <div className="w-6 h-6 rounded-full bg-[#ff6200] text-white text-[11px] font-extrabold flex items-center justify-center">
                {user?.name?.charAt(0) || 'A'}
              </div>
              <div className="hidden md:block text-left leading-tight">
                <p className="text-[11px] font-bold text-white">
                  {user?.name || 'Administrator'}
                </p>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#ff6200]/15 border border-[#ff6200]/40 text-[10px] font-bold uppercase tracking-wider text-[#ff6200]">
                Admin
              </span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Header-Triggered Add Product Modal */}
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddProduct={handlePublishFromHeader}
      />

      {/* Smooth Toast Confirmation */}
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
