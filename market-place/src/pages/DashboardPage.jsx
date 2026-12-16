import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import WelcomeBanner from '../components/dashboard/WelcomeBanner';
import DashboardStats from '../components/dashboard/DashboardStats';
import RecentOrders from '../components/dashboard/RecentOrders';
import SalesChart from '../components/dashboard/SalesChart';
import TopProducts from '../components/dashboard/TopProducts';

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  const handleSearch = (query) => {
    const trimmedQuery = query.trim();
    if (trimmedQuery) navigate(`/products?q=${encodeURIComponent(trimmedQuery)}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30">
      <div className="relative z-30">
        <DashboardHeader
          title="Overview"
          subtitle="Marketplace account overview"
          activeTab={activeTab}
          onTabChange={(tabId) => {
            setActiveTab(tabId);
            if (tabId === 'overview') navigate('/dashboard');
            else navigate(`/dashboard/${tabId}`);
          }}
          onSearch={handleSearch}
        />
      </div>

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-8 pt-20 sm:px-6">
        <WelcomeBanner userName={user?.name || 'User'} userRole={user?.role || 'user'} showActions={false} />
        <div className="mb-8 rounded-2xl border border-gray-100 bg-white shadow-sm">
          <DashboardStats />
        </div>

        <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <SalesChart />
          <section className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
            <header className="border-b border-gray-100 p-6">
              <h2 className="text-xl font-bold text-gray-900">
                {user?.role === 'seller' || user?.role === 'both' ? 'Top Products' : 'Products in Your Orders'}
              </h2>
              <p className="text-sm text-gray-600">Calculated from recorded order items</p>
            </header>
            <TopProducts />
          </section>
        </div>

        <div className="mb-8">
          <RecentOrders />
        </div>

        <nav aria-label="Dashboard shortcuts" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Link to="/dashboard/profile" className="rounded-xl border border-gray-200 bg-white p-4 text-center font-medium text-gray-800 hover:border-blue-300 hover:text-blue-700">
            Profile
          </Link>
          <Link to="/dashboard/orders" className="rounded-xl border border-gray-200 bg-white p-4 text-center font-medium text-gray-800 hover:border-blue-300 hover:text-blue-700">
            Orders
          </Link>
          <Link to="/dashboard/wishlist" className="rounded-xl border border-gray-200 bg-white p-4 text-center font-medium text-gray-800 hover:border-blue-300 hover:text-blue-700">
            Wishlist
          </Link>
          <Link to="/dashboard/settings" className="rounded-xl border border-gray-200 bg-white p-4 text-center font-medium text-gray-800 hover:border-blue-300 hover:text-blue-700">
            Settings
          </Link>
        </nav>
      </main>
    </div>
  );
};

export default DashboardPage;
