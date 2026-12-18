import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import {
  Activity,
  BarChart3,
  Bell,
  CircleHelp,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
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
  { name: 'Store profile', path: '/seller/profile', icon: UserRound },
  { name: 'Settings', path: '/seller/settings', icon: Settings },
  { name: 'Help center', path: '/help', icon: CircleHelp }
];

const SellerLayout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const currentLink = [...mainLinks, ...accountLinks].find(link => link.path === location.pathname);
  const pageTitle = currentLink?.name === 'Dashboard' ? 'Seller Dashboard' : currentLink?.name || 'Seller Dashboard';
  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'S';
  const isDashboard = location.pathname === '/seller' || location.pathname === '/seller/dashboard';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const renderLinks = (links) => links.map(({ name, path, icon: Icon }) => {
    const isActive = path === '/seller'
      ? location.pathname === '/seller' || location.pathname === '/seller/dashboard'
      : location.pathname === path || location.pathname.startsWith(`${path}/`);

    return (
      <Link
        key={path}
        to={path}
        onClick={() => setMobileNavOpen(false)}
        aria-current={isActive ? 'page' : undefined}
        className={`relative flex min-h-12 items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-medium transition-colors ${isActive ? 'bg-blue-50 text-blue-700 before:absolute before:inset-y-0 before:left-0 before:w-1 before:rounded-full before:bg-blue-600' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
      >
        <Icon size={19} strokeWidth={isActive ? 2.4 : 1.9} aria-hidden="true" />
        <span>{name}</span>
      </Link>
    );
  });

  const sidebarContent = (
    <>
      <Link to="/seller" onClick={() => setMobileNavOpen(false)} className="flex h-28 shrink-0 items-center gap-3 border-b border-slate-100 px-6 text-slate-900">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-2xl font-bold text-white shadow-sm">S</span>
        <span>
          <span className="block text-2xl font-bold tracking-tight">MarketLink</span>
          <span className="block text-sm text-slate-500">Seller center</span>
        </span>
      </Link>

      <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-7" aria-label="Seller dashboard navigation">
        <div className="space-y-1.5">{renderLinks(mainLinks)}</div>
        <div>
          <p className="mb-3 px-4 text-xs font-bold uppercase tracking-wide text-slate-400">Account</p>
          <div className="space-y-1.5">{renderLinks(accountLinks)}</div>
        </div>
      </nav>

      <div className="shrink-0 border-t border-slate-100 p-4">
        <div className="rounded-2xl bg-[#102b59] p-4 text-white">
          <p className="font-semibold">Grow your store</p>
          <p className="mt-1 text-sm leading-5 text-blue-100">Keep your listings up to date to reach more shoppers.</p>
          <Link to="/seller/products" onClick={() => setMobileNavOpen(false)} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-400 px-3 py-2 text-sm font-semibold text-[#102b59] transition hover:bg-blue-300">
            Manage products <Package size={15} aria-hidden="true" />
          </Link>
        </div>
        <button type="button" onClick={handleLogout} className="mt-3 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-700">
          <LogOut size={18} aria-hidden="true" />
          Sign out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#f3f7fd] lg:flex">
      <aside className="sticky top-0 hidden h-screen w-[280px] shrink-0 flex-col border-r border-slate-200/80 bg-white lg:flex">
        {sidebarContent}
      </aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button type="button" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} className="absolute inset-0 bg-slate-950/40" />
          <aside className="relative flex h-full w-[min(86vw,320px)] flex-col bg-white shadow-2xl">
            <button type="button" aria-label="Close seller navigation" onClick={() => setMobileNavOpen(false)} className="absolute right-3 top-3 z-10 rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={20} /></button>
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 grid shrink-0 grid-cols-1 gap-5 bg-[#f3f7fd] px-4 pb-5 pt-6 sm:px-6 lg:px-8 lg:pb-6 lg:pt-8 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-center xl:px-10">
          <div className="flex min-w-0 items-start gap-3">
            <button type="button" aria-label={mobileNavOpen ? 'Close seller navigation' : 'Open seller navigation'} aria-expanded={mobileNavOpen} onClick={() => setMobileNavOpen(open => !open)} className="mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden">
              {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{pageTitle}</h1>
              <p className="mt-1 max-w-2xl text-sm text-slate-500 sm:text-base">
                {isDashboard ? `Welcome back, ${user?.name || 'Seller'}! Here is what is happening with your store today.` : `Manage your ${pageTitle.toLowerCase()} and keep your store running smoothly.`}
              </p>
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-2 sm:gap-3 lg:justify-end">
            <label className="relative min-w-0 max-w-[260px] flex-1 xl:w-[260px] xl:flex-none">
              <Search size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input type="search" aria-label="Search seller orders and products" placeholder="Search orders, products..." className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-blue-300 focus:ring-4 focus:ring-blue-100" />
            </label>
            <Link to={`/store/${user?.id || 'seller'}`} target="_blank" rel="noreferrer" aria-label="Open public store" title="Open public store" className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-700">
              <Store size={19} aria-hidden="true" />
            </Link>
            <div className="relative">
              <button type="button" aria-label="Seller order updates" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen(open => !open)} className="relative inline-flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-700">
                <Bell size={19} aria-hidden="true" />
                <span className="absolute right-3 top-3 h-2 w-2 rounded-full bg-blue-600 ring-2 ring-white" />
              </button>
              {notificationsOpen && (
                <div className="absolute right-0 top-14 z-50 w-64 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                  <p className="font-semibold text-slate-900">Order updates</p>
                  <p className="mt-1 text-sm text-slate-600">Check your latest customer orders and their status.</p>
                  <Link to="/seller/orders" onClick={() => setNotificationsOpen(false)} className="mt-3 inline-flex items-center gap-2 font-semibold text-blue-700 hover:text-blue-900">View orders <Activity size={16} aria-hidden="true" /></Link>
                </div>
              )}
            </div>
            <Link to="/seller/profile" className="flex shrink-0 items-center gap-3 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 shadow-sm transition hover:border-blue-200 sm:px-3">
              <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-blue-100 font-bold text-blue-800">
                {user?.avatar ? <img src={user.avatar} alt="" className="h-full w-full object-cover" /> : initial}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block max-w-36 truncate text-sm font-semibold text-slate-900">{user?.store_name || user?.name || 'Seller'}</span>
                <span className="block text-xs text-slate-500">Seller account</span>
              </span>
            </Link>
          </div>
        </header>

        <main className="flex-1 bg-[#f3f7fd] px-4 pb-8 sm:px-6 lg:px-8 lg:pb-10 xl:px-10">{children}</main>
      </div>
    </div>
  );
};

SellerLayout.propTypes = {
  children: PropTypes.node.isRequired
};

export default SellerLayout;
