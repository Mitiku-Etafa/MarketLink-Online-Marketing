import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Activity, ArrowRight, Bell, ChevronRight, Database, Menu, Package, Search, Store, Users, X } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminStats from '../components/admin/AdminStats';
import UserManagement from '../components/admin/UserManagement';
import ProductApproval from '../components/admin/ProductApproval';
import TransactionLog from '../components/admin/TransactionLog';
import ReportGenerator from '../components/admin/ReportGenerator';
import SellerCategories from '../components/seller/SellerCategories';
import orderService from '../services/orderService';
import authService from '../services/authService';

const getSignupBuckets = (users) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const buckets = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return { date, label: date.toLocaleDateString(undefined, { weekday: 'short' }), count: 0 };
  });

  users.forEach(user => {
    const createdAt = new Date(user.created_at || user.createdAt);
    if (Number.isNaN(createdAt.getTime())) return;
    const bucket = buckets.find(({ date }) => date.toDateString() === createdAt.toDateString());
    if (bucket) bucket.count += 1;
  });

  return buckets;
};

const SignupTrend = ({ users }) => {
  const buckets = useMemo(() => getSignupBuckets(users), [users]);
  const values = buckets.map(bucket => bucket.count);
  const max = Math.max(...values, 1);
  const points = values.map((value, index) => ({
    x: 14 + (index * 732) / 6,
    y: 174 - (value / max) * 150
  }));
  const path = points.map(({ x, y }, index) => `${index ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const area = `${path} L 746 180 L 14 180 Z`;

  return (
    <section className="rounded-[22px] border border-[#e5ecf8] bg-white p-5 shadow-[0_1px_2px_rgba(20,40,80,0.02)] sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">Platform growth</h2>
          <p className="mt-1 text-sm text-slate-500">New account registrations, last 7 days</p>
        </div>
        <span className="rounded-xl bg-blue-50 px-4 py-2 text-sm font-medium text-slate-600">Last 7 days</span>
      </div>
      <div className="mt-5 overflow-hidden">
        <svg viewBox="0 0 760 200" className="h-[190px] w-full sm:h-[220px]" role="img" aria-label="New user registrations over the last seven days">
          {[20, 60, 100, 140, 180].map(y => <line key={y} x1="10" x2="750" y1={y} y2={y} stroke="#e8eef8" strokeWidth="1" />)}
          <path d={area} fill="#2563eb" fillOpacity="0.09" />
          <path d={path} fill="none" stroke="#2864ed" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          {points.map(({ x, y }, index) => <circle key={index} cx={x} cy={y} r="5.5" fill="white" stroke="#2864ed" strokeWidth="3.5" />)}
        </svg>
        <div className="mt-1 grid grid-cols-7 text-center text-xs text-slate-500 sm:text-sm">
          {buckets.map(bucket => <span key={bucket.date.toISOString()}>{bucket.label}</span>)}
        </div>
      </div>
    </section>
  );
};

const StatusRow = ({ label, state, Icon }) => {
  const available = state === 'Available';
  const checking = state === 'Checking';
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#f5f8fd] p-4 sm:p-5">
      <div className="flex min-w-0 items-center gap-3">
        <span className={`h-3 w-3 shrink-0 rounded-full ${checking ? 'bg-amber-400' : available ? 'bg-emerald-500' : 'bg-red-500'}`} />
        <Icon className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
        <span className="truncate font-semibold text-slate-800">{label}</span>
      </div>
      <span className={`rounded-full px-3 py-1.5 text-xs font-semibold sm:text-sm ${checking ? 'bg-amber-50 text-amber-800' : available ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>{state}</span>
    </div>
  );
};

const AdminPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const routeTab = location.pathname.split('/')[2] || 'dashboard';
  const [activeTab, setActiveTab] = useState(routeTab);
  const [statsData, setStatsData] = useState(null);
  const [usersData, setUsersData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statsError, setStatsError] = useState('');
  const [usersError, setUsersError] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => setActiveTab(routeTab), [routeTab]);

  const fetchAdminData = useCallback(async () => {
    setLoading(true);
    setStatsError('');
    setUsersError('');
    const [statsResult, usersResult] = await Promise.allSettled([
      orderService.getAdminStats(),
      authService.getAllUsers()
    ]);

    if (statsResult.status === 'fulfilled') setStatsData(statsResult.value);
    else {
      console.error('Error fetching admin statistics:', statsResult.reason);
      setStatsError(statsResult.reason?.message || 'Platform statistics could not be loaded.');
    }

    if (usersResult.status === 'fulfilled') setUsersData(Array.isArray(usersResult.value) ? usersResult.value : []);
    else {
      console.error('Error fetching admin users:', usersResult.reason);
      setUsersError(usersResult.reason?.message || 'User directory could not be loaded.');
    }

    setLoading(false);
  }, []);

  useEffect(() => { fetchAdminData(); }, [fetchAdminData]);

  const goToTab = (tab) => {
    setActiveTab(tab);
    navigate(tab === 'dashboard' ? '/admin' : `/admin/${tab}`);
    setMobileNavOpen(false);
  };

  const exportAudit = () => {
    if (!statsData) return;
    const rows = Object.entries(statsData).map(([key, value]) => `"${key}","${String(value).replaceAll('"', '""')}"`).join('\n');
    const url = URL.createObjectURL(new Blob([`Metric,Value\n${rows}`], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'platform-audit.csv';
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const pageTitles = {
    dashboard: 'Platform overview',
    users: 'Users',
    products: 'Products',
    categories: 'Categories',
    transactions: 'Transactions',
    reports: 'Reports',
    settings: 'Settings'
  };
  const pageTitle = pageTitles[activeTab] || 'Admin console';
  const pageDescription = activeTab === 'dashboard'
    ? 'Real-time statistics across all shops'
    : `Manage ${pageTitle.toLowerCase()} across the marketplace.`;

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            {statsError && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"><span>{statsError}</span><button type="button" onClick={fetchAdminData} className="font-semibold underline">Retry</button></div>}
            <section className="relative isolate flex min-h-[190px] overflow-hidden rounded-[24px] bg-gradient-to-r from-blue-600 via-blue-600 to-blue-500 px-6 py-7 text-white shadow-sm sm:px-9 sm:py-8 lg:min-h-[195px] lg:px-12">
              <div className="relative z-10 flex max-w-3xl flex-col items-start justify-center">
                <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-blue-100">Marketplace operations</p>
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">Marketplace is growing fast</h2>
                <p className="mt-2 max-w-2xl text-sm text-blue-100 sm:text-lg">Monitor users, approve products, and review transactions in one place.</p>
                <button type="button" onClick={exportAudit} disabled={!statsData || loading} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 py-2.5 font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                  Generate audit <ArrowRight size={18} aria-hidden="true" />
                </button>
              </div>
              <div className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full bg-white/10" />
              <div className="pointer-events-none absolute -bottom-40 right-[12%] h-72 w-72 rounded-full bg-blue-300/20" />
              <div className="pointer-events-none absolute right-[18%] top-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-400/70"><Users size={24} aria-hidden="true" /></div>
              <div className="pointer-events-none absolute right-[7%] top-[72px] flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-300/70"><Store size={30} aria-hidden="true" /></div>
            </section>

            <AdminStats statsData={statsData} loading={loading} />

            <div className="grid gap-5 2xl:grid-cols-[1.45fr_1fr]">
              <SignupTrend users={usersData} />
              <section className="rounded-[22px] border border-[#e5ecf8] bg-white p-5 shadow-[0_1px_2px_rgba(20,40,80,0.02)] sm:p-7">
                <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">System status</h2>
                <p className="mt-1 text-sm text-slate-500">Admin data services</p>
                <div className="mt-6 space-y-3">
                  <StatusRow label="Platform metrics" state={loading ? 'Checking' : statsError ? 'Unavailable' : 'Available'} Icon={Database} />
                  <StatusRow label="User directory" state={loading ? 'Checking' : usersError ? 'Unavailable' : 'Available'} Icon={Users} />
                </div>
                {usersError && <p role="alert" className="mt-4 text-sm text-red-700">{usersError}</p>}
              </section>
            </div>

            <div className="grid gap-5 2xl:grid-cols-[1.45fr_1fr]">
              <section className="rounded-[22px] border border-[#e5ecf8] bg-white p-5 shadow-[0_1px_2px_rgba(20,40,80,0.02)] sm:p-7">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">Platform management</h2>
                  <p className="mt-1 text-sm text-slate-500">Quick access to key areas</p>
                </div>
                <div className="mt-5 space-y-3">
                  <button type="button" onClick={() => goToTab('users')} className="group flex min-h-[66px] w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4 text-left transition hover:border-blue-200 hover:bg-blue-50/40">
                    <span className="flex min-w-0 items-center gap-3"><Users className="h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" /><span className="font-semibold text-slate-800">Manage users</span><span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-800">{loading ? '—' : Number(statsData?.totalUsers || 0).toLocaleString()}</span></span><ChevronRight className="h-5 w-5 shrink-0 text-slate-400 group-hover:text-blue-700" aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => goToTab('products')} className="group flex min-h-[66px] w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4 text-left transition hover:border-blue-200 hover:bg-blue-50/40">
                    <span className="flex min-w-0 items-center gap-3"><Package className="h-5 w-5 shrink-0 text-sky-600" aria-hidden="true" /><span className="font-semibold text-slate-800">Product catalog</span><span className="rounded-full bg-sky-50 px-3 py-1 text-sm font-semibold text-sky-800">{loading ? '—' : Number(statsData?.totalProducts || 0).toLocaleString()}</span></span><ChevronRight className="h-5 w-5 shrink-0 text-slate-400 group-hover:text-blue-700" aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => goToTab('transactions')} className="group flex min-h-[66px] w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4 text-left transition hover:border-blue-200 hover:bg-blue-50/40">
                    <span className="flex min-w-0 items-center gap-3"><Activity className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" /><span className="font-semibold text-slate-800">Transactions</span><span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-800">{loading ? '—' : Number(statsData?.totalOrders || 0).toLocaleString()}</span></span><ChevronRight className="h-5 w-5 shrink-0 text-slate-400 group-hover:text-blue-700" aria-hidden="true" />
                  </button>
                </div>
              </section>

              <section className="rounded-[22px] border border-[#e5ecf8] bg-white p-5 shadow-[0_1px_2px_rgba(20,40,80,0.02)] sm:p-7">
                <header className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">Recent accounts</h2>
                    <p className="mt-1 text-sm text-slate-500">Latest registered users</p>
                  </div>
                  <button type="button" onClick={() => goToTab('users')} className="inline-flex shrink-0 items-center gap-1.5 pt-2 text-sm font-semibold text-blue-700 hover:text-blue-900">View all <ArrowRight size={16} aria-hidden="true" /></button>
                </header>
                {usersError ? <p className="py-8 text-sm text-red-700">{usersError}</p> : usersData.length ? (
                  <ul className="divide-y divide-slate-100">
                    {usersData.slice(0, 3).map(account => (
                      <li key={account.id} className="flex min-h-[74px] items-center gap-3 py-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100 font-bold text-blue-800">{account.avatar ? <img src={account.avatar} alt="" className="h-full w-full object-cover" /> : account.name?.trim()?.charAt(0)?.toUpperCase() || 'U'}</span>
                        <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-slate-800">{account.name || account.email}</span><span className="block truncate text-sm capitalize text-slate-500">{account.role || 'user'}</span></span>
                        <span className="hidden text-right text-xs text-slate-400 sm:block">{account.created_at ? new Date(account.created_at).toLocaleDateString() : '—'}</span>
                      </li>
                    ))}
                  </ul>
                ) : loading ? <div className="h-40 animate-pulse rounded-xl bg-slate-50" /> : <p className="py-8 text-sm text-slate-500">No accounts found.</p>}
              </section>
            </div>
          </div>
        );
      case 'users': return <UserManagement />;
      case 'products': return <ProductApproval />;
      case 'transactions': return <TransactionLog />;
      case 'reports': return <ReportGenerator />;
      case 'categories': return <SellerCategories />;
      case 'settings':
        return (
          <section className="rounded-[22px] border border-[#e5ecf8] bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-3xl font-bold text-slate-900">Admin settings</h2>
            <p className="mt-2 text-slate-600">Review platform security and service settings.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Link className="rounded-xl border border-slate-200 p-5 font-semibold text-blue-800 hover:bg-blue-50" to="/security">Security center</Link>
              <Link className="rounded-xl border border-slate-200 p-5 font-semibold text-blue-800 hover:bg-blue-50" to="/payment-methods">Payment settings</Link>
            </div>
          </section>
        );
      default: return <p className="rounded-xl bg-white p-6 text-slate-600">This admin section is not available.</p>;
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f7fd] lg:flex">
      <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} mobileOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 grid shrink-0 grid-cols-1 gap-5 bg-[#f3f7fd] px-4 pb-5 pt-6 sm:px-6 lg:px-8 lg:pb-6 lg:pt-8 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-center xl:px-10">
          <div className="flex min-w-0 items-start gap-3">
            <button type="button" aria-label={mobileNavOpen ? 'Close admin navigation' : 'Open admin navigation'} aria-expanded={mobileNavOpen} onClick={() => setMobileNavOpen(open => !open)} className="mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden">{mobileNavOpen ? <X size={20} /> : <Menu size={20} />}</button>
            <div className="min-w-0">
              <h1 className="truncate text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{pageTitle}</h1>
              <p className="mt-1 max-w-2xl text-sm text-slate-500 sm:text-base">{pageDescription}</p>
            </div>
          </div>
          <div className="flex min-w-0 items-center gap-2 sm:gap-3 xl:justify-end">
            <label className="relative min-w-0 max-w-[320px] flex-1 xl:w-[320px] xl:flex-none">
              <Search size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input type="search" aria-label="Search admin users, shops, and orders" placeholder="Search users, shops, orders..." className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-blue-300 focus:ring-4 focus:ring-blue-100" />
            </label>
            <Link to="/admin/transactions" aria-label="Review recent transactions" title="Transactions" className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-700"><Bell className="h-5 w-5" aria-hidden="true" /></Link>
            <Link to="/admin/settings" aria-label={`Admin account${user?.name ? `: ${user.name}` : ''}`} className="flex shrink-0 items-center gap-3 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 shadow-sm transition hover:border-blue-200 sm:px-3">
              <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-blue-100 font-semibold text-blue-800">{user?.avatar ? <img src={user.avatar} alt="" className="h-full w-full object-cover" /> : user?.name?.trim()?.charAt(0)?.toUpperCase() || 'A'}</span>
              <span className="hidden text-left sm:block"><span className="block max-w-36 truncate text-sm font-semibold text-slate-900">{user?.name || 'Admin'}</span><span className="block text-xs text-slate-500">Super administrator</span></span>
            </Link>
          </div>
        </header>
        <main className="flex-1 bg-[#f3f7fd] px-4 pb-8 sm:px-6 lg:px-8 lg:pb-10 xl:px-10">{renderContent()}</main>
      </div>
    </div>
  );
};

export default AdminPage;
