import { BarChart3, CreditCard, LayoutDashboard, LogOut, Package, Settings, Tag, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'users', label: 'Users', Icon: Users },
  { id: 'products', label: 'Products', Icon: Package },
  { id: 'categories', label: 'Categories', Icon: Tag },
  { id: 'transactions', label: 'Transactions', Icon: CreditCard },
  { id: 'reports', label: 'Reports', Icon: BarChart3 }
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
    <aside className="flex h-full w-[280px] shrink-0 flex-col border-r border-slate-200/80 bg-white">
      <Link to="/admin" onClick={onClose} className="flex h-28 shrink-0 items-center gap-3 border-b border-slate-100 px-6 text-slate-900">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-800 text-2xl font-bold text-white shadow-sm">A</span>
        <span>
          <span className="block text-2xl font-bold tracking-tight">MarketLink</span>
          <span className="block text-sm text-slate-500">Admin console</span>
        </span>
      </Link>

      <nav aria-label="Admin navigation" className="flex-1 space-y-8 overflow-y-auto px-4 py-7">
        <div>
          <p className="mb-3 px-4 text-xs font-bold uppercase tracking-wide text-slate-400">Platform</p>
          <div className="space-y-1.5">
            {menuItems.map(({ id, label, Icon }) => (
              <button key={id} type="button" onClick={() => goTo(id)} aria-current={activeTab === id ? 'page' : undefined} className={`relative flex min-h-12 w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-[15px] font-medium transition-colors ${activeTab === id ? 'bg-blue-50 text-blue-700 before:absolute before:inset-y-0 before:left-0 before:w-1 before:rounded-full before:bg-blue-600' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}>
                <Icon size={19} strokeWidth={activeTab === id ? 2.4 : 1.9} aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-3 px-4 text-xs font-bold uppercase tracking-wide text-slate-400">System</p>
          <button type="button" onClick={() => goTo('settings')} aria-current={activeTab === 'settings' ? 'page' : undefined} className={`relative flex min-h-12 w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-[15px] font-medium transition-colors ${activeTab === 'settings' ? 'bg-blue-50 text-blue-700 before:absolute before:inset-y-0 before:left-0 before:w-1 before:rounded-full before:bg-blue-600' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}>
            <Settings size={19} strokeWidth={activeTab === 'settings' ? 2.4 : 1.9} aria-hidden="true" /><span>Settings</span>
          </button>
        </div>
      </nav>

      <div className="shrink-0 border-t border-slate-100 p-4">
        <div className="mb-3 rounded-2xl bg-[#102b59] p-4 text-white">
          <p className="font-semibold">Admin console</p>
          <p className="mt-1 text-sm leading-5 text-blue-100">Manage accounts, products, and marketplace settings.</p>
        </div>
        <div className="mb-2 flex min-w-0 items-center gap-3 px-2 py-2">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-800">{user?.name?.trim()?.charAt(0)?.toUpperCase() || 'A'}</span>
          <span className="min-w-0"><span className="block truncate text-sm font-semibold text-slate-900">{user?.name || 'Administrator'}</span><span className="block truncate text-xs text-slate-500">Super administrator</span></span>
        </div>
        <button type="button" onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-700"><LogOut size={18} aria-hidden="true" />Sign out</button>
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