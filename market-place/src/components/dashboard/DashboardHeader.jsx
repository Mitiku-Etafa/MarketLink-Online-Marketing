import React, { useState } from 'react';
import { Bell, Menu, Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';

const DashboardHeader = ({ onSearch, onMenuToggle, menuOpen = false }) => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'U';

  const handleSearch = (event) => {
    event.preventDefault();
    const query = searchQuery.trim();
    if (query) onSearch?.(query);
  };

  return (
    <header className="sticky top-0 z-40 flex min-h-[76px] flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6 md:h-[76px] md:flex-nowrap md:py-0 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button type="button" onClick={onMenuToggle} aria-label={menuOpen ? 'Close dashboard navigation' : 'Open dashboard navigation'} aria-expanded={menuOpen} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-700 lg:hidden">
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <h1 className="truncate text-xl font-bold text-slate-900 sm:text-2xl">Dashboard</h1>
      </div>

      <form onSubmit={handleSearch} role="search" className="relative ml-auto hidden min-w-0 max-w-2xl flex-1 md:block">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" aria-hidden="true" />
        <input type="search" aria-label="Search products" placeholder="Search products" value={searchQuery} onChange={event => setSearchQuery(event.target.value)} className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-base outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100" />
      </form>

      <div className="flex shrink-0 items-center gap-3 sm:gap-4">
        <Link to="/dashboard/orders" aria-label="View order updates" className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50">
          <Bell className="h-5 w-5" aria-hidden="true" />
        </Link>
        <Link to="/dashboard/profile" aria-label="Open your profile" className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 font-semibold text-emerald-800 transition hover:bg-emerald-100">
          {initial}
        </Link>
      </div>

      <form onSubmit={handleSearch} role="search" className="order-3 basis-full md:hidden">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
          <input type="search" aria-label="Search products" placeholder="Search products" value={searchQuery} onChange={event => setSearchQuery(event.target.value)} className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 shadow-sm outline-none focus:border-emerald-700" />
        </div>
      </form>
    </header>
  );
};

export default DashboardHeader;
