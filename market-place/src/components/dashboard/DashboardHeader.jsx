import { useState } from 'react';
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

  const searchField = (
    <div className="relative">
      <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
      <input type="search" aria-label="Search products" placeholder="Search products" value={searchQuery} onChange={event => setSearchQuery(event.target.value)} className="h-12 w-full rounded-xl border border-[#e1eafa] bg-[#f2f6fd] pl-12 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100 sm:text-base" />
    </div>
  );

  return (
    <header className="sticky top-0 z-40 grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center md:grid-cols-[auto_minmax(0,1fr)_auto] gap-3 border-b border-[#e5ecf8] bg-white px-4 py-3 sm:px-6 lg:h-[76px] lg:gap-5 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button type="button" onClick={onMenuToggle} aria-label={menuOpen ? 'Close dashboard navigation' : 'Open dashboard navigation'} aria-expanded={menuOpen} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-700 lg:hidden">
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <h1 className="truncate text-xl font-bold text-slate-900 sm:text-2xl">Dashboard</h1>
      </div>

      <form onSubmit={handleSearch} role="search" className="hidden min-w-0 md:block">
        {searchField}
      </form>

      <div className="flex shrink-0 items-center gap-3 sm:gap-4">
        <Link to="/dashboard/orders" aria-label="View your orders" title="Orders" className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#e1eafa] text-slate-700 transition hover:border-blue-200 hover:bg-blue-50">
          <Bell className="h-5 w-5" aria-hidden="true" />
        </Link>
        <Link to="/dashboard/profile" aria-label="Open your profile" className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-blue-100 font-semibold text-blue-800 transition hover:bg-blue-200">
          {user?.avatar ? <img src={user.avatar} alt="" className="h-full w-full object-cover" /> : initial}
        </Link>
      </div>

      <form onSubmit={handleSearch} role="search" className="col-span-2 md:hidden">
        {searchField}
      </form>
    </header>
  );
};

export default DashboardHeader;