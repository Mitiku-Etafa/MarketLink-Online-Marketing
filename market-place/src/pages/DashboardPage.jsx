import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Package, Settings, UserRound } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import WelcomeBanner from '../components/dashboard/WelcomeBanner';
import DashboardStats from '../components/dashboard/DashboardStats';
import RecentOrders from '../components/dashboard/RecentOrders';
import SalesChart from '../components/dashboard/SalesChart';
import TopProducts from '../components/dashboard/TopProducts';

const DashboardPage = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#f8faf9]">
      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-10 pt-5 sm:px-6 sm:pt-7 lg:px-8">
        <WelcomeBanner userName={user?.name || 'User'} userRole={user?.role || 'user'} showActions={false} />
        <div className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <DashboardStats />
        </div>

        <div className="mb-6 grid grid-cols-1 gap-5 xl:grid-cols-[1.25fr_0.9fr]">
          <SalesChart />
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <header className="flex items-start justify-between gap-4 p-5 sm:p-6">
              <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {user?.role === 'seller' || user?.role === 'both' ? 'Top Products' : 'Products in Your Orders'}
              </h2>
              <p className="mt-1 text-slate-500">Calculated from recorded order items</p>
              </div>
              <Link to={user?.role === 'seller' || user?.role === 'both' ? '/seller/products' : '/products'} className="shrink-0 text-sm font-semibold text-emerald-700 hover:text-emerald-900">View all</Link>
            </header>
            <TopProducts />
          </section>
        </div>

        <div className="mb-8">
          <RecentOrders />
        </div>

        <nav aria-label="Dashboard shortcuts" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { to: '/dashboard/profile', label: 'Profile', description: 'Your account details', Icon: UserRound },
            { to: '/dashboard/orders', label: 'Orders', description: 'Track your purchases', Icon: Package },
            { to: '/dashboard/wishlist', label: 'Wishlist', description: 'Your saved items', Icon: Heart },
            { to: '/dashboard/settings', label: 'Settings', description: 'Account and alerts', Icon: Settings }
          ].map(({ to, label, description, Icon: ICON }) => (
            <Link key={to} to={to} className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-emerald-200 hover:shadow-sm sm:p-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-100">{React.createElement(ICON, { className: 'h-5 w-5', 'aria-hidden': true })}</span>
              <span><span className="block font-semibold text-slate-900">{label}</span><span className="mt-0.5 block text-sm text-slate-500">{description}</span></span>
            </Link>
          ))}
        </nav>
      </main>
    </div>
  );
};

export default DashboardPage;
