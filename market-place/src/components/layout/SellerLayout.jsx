import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import {
  BarChart3,
  Bell,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  Store,
  Tag,
  UserRound,
  X
} from 'lucide-react';
import { useAuth } from '../../context/useAuth';

const mainLinks = [
  { name: 'Dashboard', path: '/seller', icon: LayoutDashboard },
  { name: 'Products', path: '/seller/products', icon: Package },
  { name: 'Orders', path: '/seller/orders', icon: ShoppingCart },
  { name: 'Categories', path: '/seller/categories', icon: Tag },
  { name: 'Analytics', path: '/seller/analytics', icon: BarChart3 }
];

const accountLinks = [
  { name: 'Shop profile', path: '/seller/profile', icon: UserRound },
  { name: 'Settings', path: '/seller/settings', icon: Settings }
];

const SellerLayout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const currentLink = [...mainLinks, ...accountLinks].find(link => link.path === location.pathname);
  const pageTitle = currentLink?.name === 'Dashboard' ? 'Dashboard' : currentLink?.name || 'Dashboard';
  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'S';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const renderLinks = (links) => links.map(({ name, path, icon: ICON }) => {
    const isActive = path === '/seller'
      ? location.pathname === '/seller' || location.pathname === '/seller/dashboard'
      : location.pathname === path || location.pathname.startsWith(`${path}/`);
    return (
      <Link
        key={path}
        to={path}
        onClick={() => setMobileNavOpen(false)}
        aria-current={isActive ? 'page' : undefined}
        className={`flex items-center gap-3 rounded-2xl px-4 py-3.5 text-sm font-semibold transition-colors ${isActive ? 'bg-emerald-700 text-white' : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'}`}
      >
        {React.createElement(ICON, { size: 20, 'aria-hidden': true })}
        <span>{name}</span>
      </Link>
    );
  });

  const sidebarContent = (
    <>
      <Link to="/" onClick={() => setMobileNavOpen(false)} className="flex h-[104px] shrink-0 items-center gap-3 border-b border-slate-100 px-7 text-slate-900">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-700 text-white"><Store size={27} aria-hidden="true" /></span>
        <span className="text-2xl font-bold tracking-tight">Seller Hub</span>
      </Link>
      <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-7" aria-label="Seller dashboard navigation">
        <div>
          <p className="mb-3 px-3 text-xs font-semibold text-slate-500">Main menu</p>
          <div className="space-y-1.5">{renderLinks(mainLinks)}</div>
        </div>
        <div>
          <p className="mb-3 px-3 text-xs font-semibold text-slate-500">Business</p>
          <div className="space-y-1.5">{renderLinks(accountLinks)}</div>
        </div>
      </nav>
      <div className="shrink-0 border-t border-slate-200 p-5">
        <button type="button" onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left font-semibold text-red-700 transition hover:bg-red-50">
          <LogOut size={20} aria-hidden="true" />
          Sign out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#f8faf9] lg:flex">
      <aside className="sticky top-0 hidden h-screen w-[272px] shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        {sidebarContent}
      </aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button type="button" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} className="absolute inset-0 bg-slate-950/40" />
          <aside className="relative flex h-full w-[min(86vw,320px)] flex-col bg-white shadow-2xl">{sidebarContent}</aside>
        </div>
      )}

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-[76px] shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" aria-label={mobileNavOpen ? 'Close seller navigation' : 'Open seller navigation'} aria-expanded={mobileNavOpen} onClick={() => setMobileNavOpen(open => !open)} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-700 lg:hidden">
              {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h1 className="truncate text-xl font-bold text-slate-900 sm:text-2xl">{pageTitle}</h1>
          </div>

          <div className="flex shrink-0 items-center gap-3 sm:gap-5">
            <Link to={`/store/${user?.id || 'seller'}`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-50 px-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 sm:px-4">
              <Store size={17} aria-hidden="true" />
              <span className="hidden sm:inline">Public store</span>
            </Link>
            <div className="relative">
              <button type="button" aria-label="Seller order updates" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen(open => !open)} className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100">
                <Bell size={21} aria-hidden="true" />
              </button>
              {notificationsOpen && (
                <div className="absolute right-0 top-12 z-50 w-64 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                  <p className="font-semibold text-slate-900">Order updates</p>
                  <p className="mt-1 text-sm text-slate-600">Check your latest customer orders and their status.</p>
                  <Link to="/seller/orders" onClick={() => setNotificationsOpen(false)} className="mt-3 inline-flex font-semibold text-emerald-700 hover:text-emerald-900">View orders</Link>
                </div>
              )}
            </div>
            <span className="hidden h-9 w-px bg-slate-200 sm:block" />
            <Link to="/seller/profile" className="flex items-center gap-3 rounded-xl px-1.5 py-1 transition hover:bg-slate-50">
              <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-amber-300 font-semibold text-slate-900">
                {user?.avatar ? <img src={user.avatar} alt="" className="h-full w-full rounded-xl object-cover" /> : initial}
                <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500" />
              </span>
              <span className="hidden text-left sm:block">
                <span className="block max-w-40 truncate text-sm font-semibold text-slate-900">{user?.name || 'Seller'}</span>
                <span className="block text-xs capitalize text-slate-500">Seller</span>
              </span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
};

SellerLayout.propTypes = {
  children: PropTypes.node.isRequired
};

export default SellerLayout;
