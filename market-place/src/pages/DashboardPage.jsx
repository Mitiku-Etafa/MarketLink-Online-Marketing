import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Heart, Package, RotateCcw, Settings, ShoppingBag, Star, Truck, UserRound } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useCart } from '../context/useCart';
import orderService from '../services/orderService';
import WelcomeBanner from '../components/dashboard/WelcomeBanner';
import DashboardStats from '../components/dashboard/DashboardStats';
import RecentOrders from '../components/dashboard/RecentOrders';
import SalesChart from '../components/dashboard/SalesChart';
import TopProducts from '../components/dashboard/TopProducts';

const statusItems = [
  { label: 'Pending', match: ['pending'], Icon: CreditCard, tone: 'bg-amber-50 text-amber-600' },
  { label: 'Processing', match: ['processing'], Icon: Package, tone: 'bg-blue-50 text-blue-600' },
  { label: 'Shipped', match: ['shipped'], Icon: Truck, tone: 'bg-sky-50 text-sky-600' },
  { label: 'Delivered', match: ['delivered'], Icon: Star, tone: 'bg-violet-50 text-violet-600' },
  { label: 'Cancelled', match: ['cancelled'], Icon: RotateCcw, tone: 'bg-emerald-50 text-emerald-600' }
];

const OrderStatusStrip = ({ orders }) => (
  <section aria-label="Order status summary" className="mb-5 grid grid-cols-2 overflow-hidden rounded-[22px] border border-[#e5ecf8] bg-white shadow-[0_1px_2px_rgba(20,40,80,0.02)] sm:grid-cols-3 xl:grid-cols-5">
    {statusItems.map(({ label, match, Icon, tone }, index) => {
      const count = orders.filter(order => match.includes(String(order.status || '').toLowerCase())).length;
      return (
        <div key={label} className={`flex min-h-[94px] items-center gap-3 px-4 py-4 sm:px-5 ${index < statusItems.length - 1 ? 'xl:border-r xl:border-slate-100' : ''}`}>
          <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${tone}`}><Icon size={21} aria-hidden="true" /></span>
          <span className="min-w-0"><span className="block truncate text-sm text-slate-500">{label}</span><span className="block text-2xl font-bold text-slate-900">{count.toLocaleString()}</span></span>
        </div>
      );
    })}
  </section>
);

const DashboardPage = () => {
  const { user } = useAuth();
  const { savedItems, loading: shoppingDataLoading, error: shoppingDataError } = useCart();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const ordersData = await orderService.getMyOrders();
      setOrders(Array.isArray(ordersData) ? ordersData : []);
    } catch (loadError) {
      console.error('Error fetching buyer dashboard data:', loadError);
      setError(loadError.message || 'Your dashboard data could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadDashboard(); }, [loadDashboard]);

  if (loading || shoppingDataLoading) {
    return (
      <div className="mx-auto max-w-[1800px] animate-pulse space-y-5 pt-5" aria-label="Loading buyer dashboard">
        <div className="h-36 rounded-[24px] bg-blue-200/70" />
        <div className="h-24 rounded-[22px] bg-white" />
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{[1, 2, 3, 4].map(item => <div key={item} className="h-32 rounded-[20px] bg-white" />)}</div>
        <div className="grid gap-5 xl:grid-cols-[1.35fr_1fr]"><div className="h-[390px] rounded-[22px] bg-white" /><div className="h-[390px] rounded-[22px] bg-white" /></div>
      </div>
    );
  }

  const dashboardError = error || (shoppingDataError ? (typeof shoppingDataError === 'string' ? shoppingDataError : shoppingDataError.message) : '');

  if (dashboardError) {
    return (
      <section role="alert" className="mx-auto mt-8 max-w-3xl rounded-[22px] border border-red-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">Dashboard data unavailable</h2>
        <p className="mt-2 text-slate-600">{dashboardError}</p>
        <button type="button" onClick={loadDashboard} className="mt-5 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700">Try again</button>
      </section>
    );
  }

  const shortcuts = [
    { to: '/dashboard/profile', label: 'Profile', description: 'Your account details', Icon: UserRound },
    { to: '/dashboard/orders', label: 'Orders', description: 'Track your purchases', Icon: ShoppingBag },
    { to: '/dashboard/wishlist', label: 'Wishlist', description: 'Your saved items', Icon: Heart },
    { to: '/dashboard/settings', label: 'Settings', description: 'Account and alerts', Icon: Settings }
  ];

  return (
    <div className="mx-auto max-w-[1800px] space-y-5 pt-5">
      <WelcomeBanner userName={user?.name || 'there'} />
      <OrderStatusStrip orders={orders} />
      <DashboardStats orders={orders} wishlist={savedItems} />

      <div className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
        <SalesChart orders={orders} />
        <section className="overflow-hidden rounded-[22px] border border-[#e5ecf8] bg-white shadow-[0_1px_2px_rgba(20,40,80,0.02)]">
          <header className="flex items-start justify-between gap-4 p-5 sm:p-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">Products in your orders</h2>
              <p className="mt-1 text-sm text-slate-500">Calculated from recorded order items</p>
            </div>
            <Link to="/products" className="shrink-0 pt-1 text-sm font-semibold text-blue-700 hover:text-blue-900">View all</Link>
          </header>
          <TopProducts orders={orders} />
        </section>
      </div>

      <RecentOrders orders={orders} />

      <nav aria-label="Dashboard shortcuts" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {shortcuts.map(({ to, label, description, Icon }) => (
          <Link key={to} to={to} className="group flex min-h-[92px] items-center gap-4 rounded-[20px] border border-[#e5ecf8] bg-white p-4 transition hover:border-blue-200 hover:shadow-sm sm:p-5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition group-hover:bg-blue-100"><Icon className="h-5 w-5" aria-hidden="true" /></span>
            <span><span className="block font-semibold text-slate-900">{label}</span><span className="mt-0.5 block text-sm text-slate-500">{description}</span></span>
          </Link>
        ))}
      </nav>
    </div>
  );
};

export default DashboardPage;