import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { BarChart3, FileText, Heart, LayoutDashboard, LogOut, Settings, ShoppingBag, UserRound } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import DashboardHeader from '../dashboard/DashboardHeader';

const mainLinks = [
  { label: 'Dashboard', to: '/dashboard', Icon: LayoutDashboard },
  { label: 'Orders', to: '/dashboard/orders', Icon: ShoppingBag },
  { label: 'Wishlist', to: '/dashboard/wishlist', Icon: Heart }
];
const accountLinks = [
  { label: 'Profile', to: '/dashboard/profile', Icon: UserRound },
  { label: 'Settings', to: '/dashboard/settings', Icon: Settings }
];
const insightLinks = [
  { label: 'Analytics', to: '/dashboard/analytics', Icon: BarChart3 },
  { label: 'Reports', to: '/dashboard/reports', Icon: FileText }
];

const DashboardLayout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const renderLinks = (links) => links.map(({ label, to, Icon }) => {
    const active = to === '/dashboard'
      ? location.pathname.replace(/\/+$/, '') === to
      : location.pathname === to || location.pathname.startsWith(`${to}/`);
    return (
      <Link key={to} to={to} onClick={() => setMobileNavOpen(false)} aria-current={active ? 'page' : undefined} className={`relative flex min-h-12 items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-medium transition-colors ${active ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}>
        <Icon size={19} strokeWidth={active ? 2.4 : 1.9} aria-hidden="true" />
        <span>{label}</span>
      </Link>
    );
  });

  const sidebarContent = (
    <>
      <Link to="/" onClick={() => setMobileNavOpen(false)} className="flex h-28 shrink-0 items-center gap-3 border-b border-slate-100 px-6 text-slate-900">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-2xl font-bold text-white shadow-sm">M</span>
        <span className="text-2xl font-bold tracking-tight">MarketLink</span>
      </Link>
      <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-7" aria-label="Buyer dashboard navigation">
        <div>
          <p className="mb-3 px-4 text-xs font-bold uppercase tracking-wide text-slate-400">Main menu</p>
          <div className="space-y-1.5">{renderLinks(mainLinks)}</div>
        </div>
        <div>
          <p className="mb-3 px-4 text-xs font-bold uppercase tracking-wide text-slate-400">Account</p>
          <div className="space-y-1.5">{renderLinks(accountLinks)}</div>
        </div>
        <div>
          <p className="mb-3 px-4 text-xs font-bold uppercase tracking-wide text-slate-400">Insights</p>
          <div className="space-y-1.5">{renderLinks(insightLinks)}</div>
        </div>
      </nav>
      <div className="shrink-0 border-t border-slate-100 p-4">
        <button type="button" onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50">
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
          <aside className="relative flex h-full w-[min(86vw,320px)] flex-col bg-white shadow-2xl">{sidebarContent}</aside>
        </div>
      )}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <DashboardHeader
          onMenuToggle={() => setMobileNavOpen(open => !open)}
          menuOpen={mobileNavOpen}
          onSearch={(query) => navigate(`/products?q=${encodeURIComponent(query)}`)}
        />
        <main className="flex-1 bg-[#f3f7fd] px-4 pb-8 sm:px-6 lg:px-8 lg:pb-10 xl:px-10">{children}</main>
      </div>
    </div>
  );
};

DashboardLayout.propTypes = {
  children: PropTypes.node.isRequired
};

export default DashboardLayout;