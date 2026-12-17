import React from 'react';
import { BarChart3, CreditCard, LayoutDashboard, LogOut, Package, Settings, Shield, Tag, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'users', label: 'Users', Icon: Users },
  { id: 'products', label: 'Products', Icon: Package },
  { id: 'transactions', label: 'Transactions', Icon: CreditCard },
  { id: 'reports', label: 'Reports', Icon: BarChart3 },
  { id: 'categories', label: 'Categories', Icon: Tag }
];

const AdminSidebar = ({ activeTab, setActiveTab, mobileOpen = false, onClose }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const goTo = (id) => {
    setActiveTab(id);
    navigate(id === 'dashboard' ? '/admin' : `/admin/${id}`);
    onClose?.();
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const sidebar = (
    <aside className="flex h-full w-[272px] shrink-0 flex-col border-r border-slate-200 bg-white">
      <Link to="/admin" onClick={onClose} className="flex h-[104px] shrink-0 items-center gap-3 border-b border-slate-100 px-7 text-slate-900">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-700 text-white"><Shield size={27} aria-hidden="true" /></span>
        <span className="text-2xl font-bold tracking-tight">Admin panel</span>
      </Link>
      <nav aria-label="Admin navigation" className="flex-1 space-y-8 overflow-y-auto px-4 py-7">
        <div>
          <p className="mb-3 px-3 text-xs font-semibold text-slate-500">Platform</p>
          <div className="space-y-1.5">
            {menuItems.map(({ id, label, Icon }) => (
              <button key={id} type="button" onClick={() => goTo(id)} aria-current={activeTab === id ? 'page' : undefined} className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left text-sm font-semibold transition-colors ${activeTab === id ? 'bg-emerald-700 text-white' : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'}`}>
                {React.createElement(Icon, { size: 20, 'aria-hidden': true })}
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-3 px-3 text-xs font-semibold text-slate-500">System</p>
          <button type="button" onClick={() => goTo('settings')} aria-current={activeTab === 'settings' ? 'page' : undefined} className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left text-sm font-semibold transition-colors ${activeTab === 'settings' ? 'bg-emerald-700 text-white' : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'}`}>
            <Settings size={20} aria-hidden="true" /><span>Settings</span>
          </button>
        </div>
      </nav>
      <div className="shrink-0 border-t border-slate-200 p-5">
        <div className="mb-4 flex min-w-0 items-center gap-3 px-2">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 font-semibold text-emerald-800">{user?.name?.trim()?.charAt(0)?.toUpperCase() || 'A'}</span>
          <span className="min-w-0"><span className="block truncate text-sm font-semibold text-slate-900">{user?.name || 'Administrator'}</span><span className="block truncate text-xs text-slate-500">{user?.email || 'Admin account'}</span></span>
        </div>
        <button type="button" onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left font-semibold text-red-700 transition hover:bg-red-50"><LogOut size={20} aria-hidden="true" />Sign out</button>
      </div>
    </aside>
  );

  return (
    <>
      <div className="sticky top-0 hidden h-screen shrink-0 lg:block">{sidebar}</div>
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button type="button" aria-label="Close admin navigation" onClick={onClose} className="absolute inset-0 bg-slate-950/40" />
          <div className="relative h-full w-[min(86vw,320px)] shadow-2xl">{sidebar}</div>
        </div>
      )}
    </>
  );
};

export default AdminSidebar;
