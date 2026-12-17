import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BarChart3, Bell, ChevronRight, Database, Menu, Package, Users, X } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminStats from '../components/admin/AdminStats';
import UserManagement from '../components/admin/UserManagement';
import ProductApproval from '../components/admin/ProductApproval';
import TransactionLog from '../components/admin/TransactionLog';
import ReportGenerator from '../components/admin/ReportGenerator';
import SellerCategories from '../components/seller/SellerCategories';
import orderService from '../services/orderService';

const AdminPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const routeTab = location.pathname.split('/')[2] || 'dashboard';
  const [activeTab, setActiveTab] = useState(routeTab);
  const [statsData, setStatsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statsError, setStatsError] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => setActiveTab(routeTab), [routeTab]);

  const fetchAdminData = useCallback(async () => {
    setLoading(true);
    setStatsError('');
    try {
      const data = await orderService.getAdminStats();
      setStatsData(data);
    } catch (error) {
      console.error('Error fetching admin data:', error);
      setStatsError(error.message || 'Platform statistics could not be loaded.');
    } finally {
      setLoading(false);
    }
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

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <section className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Platform overview</h2>
                <p className="mt-2 text-base text-slate-500 sm:text-lg">Real-time statistics across all shops</p>
              </div>
              <button type="button" onClick={exportAudit} disabled={!statsData || loading} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50">
                <BarChart3 size={20} aria-hidden="true" />Generate audit
              </button>
            </section>

            {statsError && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"><span>{statsError}</span><button type="button" onClick={fetchAdminData} className="font-semibold underline">Retry</button></div>}
            <AdminStats statsData={statsData} loading={loading} />

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <h3 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">System status</h3>
                <div className="mt-5 space-y-3">
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 p-4 sm:p-5">
                    <div className="flex items-center gap-3"><span className={`h-3 w-3 rounded-full ${loading ? 'bg-amber-400' : statsError ? 'bg-red-500' : 'bg-emerald-500'}`} /><span className="font-semibold text-slate-800">Admin data service</span></div>
                    <span className={`rounded-full px-3 py-1.5 text-sm font-semibold ${loading ? 'bg-amber-50 text-amber-800' : statsError ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-800'}`}>{loading ? 'Checking' : statsError ? 'Unavailable' : 'Available'}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 p-4 sm:p-5">
                    <div className="flex items-center gap-3"><Database className="h-5 w-5 text-emerald-700" aria-hidden="true" /><span className="font-semibold text-slate-800">Platform metrics</span></div>
                    <span className={`rounded-full px-3 py-1.5 text-sm font-semibold ${loading ? 'bg-amber-50 text-amber-800' : statsError ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-800'}`}>{loading ? 'Checking' : statsError ? 'Unavailable' : 'Available'}</span>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <h3 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">Platform management</h3>
                <div className="mt-5 space-y-3">
                  <button type="button" onClick={() => goToTab('users')} className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-dashed border-slate-200 p-4 text-left transition hover:border-emerald-300 hover:bg-emerald-50/40 sm:p-5">
                    <span className="flex min-w-0 items-center gap-3"><Users className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" /><span className="font-semibold text-slate-800">Manage users</span><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-sm font-semibold text-emerald-800">{loading ? '—' : Number(statsData?.totalUsers || 0).toLocaleString()}</span></span>
                    <ChevronRight className="h-5 w-5 shrink-0 text-slate-400 group-hover:text-emerald-700" aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => goToTab('products')} className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-dashed border-slate-200 p-4 text-left transition hover:border-amber-300 hover:bg-amber-50/40 sm:p-5">
                    <span className="flex min-w-0 items-center gap-3"><Package className="h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" /><span className="font-semibold text-slate-800">Product catalog</span><span className="rounded-full bg-amber-100 px-2.5 py-1 text-sm font-semibold text-amber-800">{loading ? '—' : Number(statsData?.totalProducts || 0).toLocaleString()}</span></span>
                    <ChevronRight className="h-5 w-5 shrink-0 text-slate-400 group-hover:text-amber-700" aria-hidden="true" />
                  </button>
                </div>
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
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-3xl font-bold text-slate-900">Admin settings</h2>
            <p className="mt-2 text-slate-600">Review platform security and service settings.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Link className="rounded-xl border border-slate-200 p-5 font-semibold text-emerald-800 hover:bg-emerald-50" to="/security">Security center</Link>
              <Link className="rounded-xl border border-slate-200 p-5 font-semibold text-emerald-800 hover:bg-emerald-50" to="/payment-methods">Payment settings</Link>
            </div>
          </section>
        );
      default: return <p className="rounded-xl bg-white p-6 text-slate-600">This admin section is not available.</p>;
    }
  };

  return (
    <div className="min-h-screen bg-[#f8faf9] lg:flex">
      <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} mobileOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-[76px] shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3"><button type="button" aria-label={mobileNavOpen ? 'Close admin navigation' : 'Open admin navigation'} aria-expanded={mobileNavOpen} onClick={() => setMobileNavOpen(open => !open)} className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 lg:hidden">{mobileNavOpen ? <X size={20} /> : <Menu size={20} />}</button><h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Dashboard</h1></div>
          <div className="flex items-center gap-3 sm:gap-4"><Link to="/admin/transactions" aria-label="Review recent transactions" className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50"><Bell className="h-5 w-5" aria-hidden="true" /></Link><Link to="/admin/settings" aria-label={`Admin account${user?.name ? `: ${user.name}` : ''}`} className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 font-semibold text-emerald-800">{user?.name?.trim()?.charAt(0)?.toUpperCase() || 'A'}</Link></div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{renderContent()}</main>
      </div>
    </div>
  );
};

export default AdminPage;
