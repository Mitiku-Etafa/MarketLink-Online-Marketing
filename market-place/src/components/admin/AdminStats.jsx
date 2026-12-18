import { DollarSign, Package, Store, Users } from 'lucide-react';

const AdminStats = ({ statsData, loading }) => {
  const cardStyles = [
    { label: 'Total users', value: Number(statsData?.totalUsers || 0).toLocaleString(), Icon: Users, tone: 'bg-blue-50 text-blue-600' },
    { label: 'Active shops', value: Number(statsData?.activeSellers || 0).toLocaleString(), Icon: Store, tone: 'bg-sky-400 text-white' },
    { label: 'Total products', value: Number(statsData?.totalProducts || 0).toLocaleString(), Icon: Package, tone: 'bg-emerald-500 text-white' },
    { label: 'Platform revenue', value: `ETB ${Number(statsData?.totalRevenue || 0).toLocaleString(undefined, { notation: 'compact', maximumFractionDigits: 1 })}`, Icon: DollarSign, tone: 'bg-violet-100 text-violet-600' }
  ];

  if (loading) {
    return (
      <div aria-label="Loading platform metrics" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[1, 2, 3, 4].map(item => <div key={item} className="h-[124px] animate-pulse rounded-[22px] border border-[#e5ecf8] bg-white" />)}
      </div>
    );
  }

  return (
    <section aria-label="Platform metrics" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {cardStyles.map(({ label, value, Icon, tone }) => (
        <article key={label} className="flex min-h-[124px] items-center justify-between rounded-[20px] border border-[#e5ecf8] bg-white p-4 shadow-[0_1px_2px_rgba(20,40,80,0.02)] sm:p-5 xl:p-4 2xl:p-5">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-500 sm:text-base">{label}</p>
            <p className="mt-2 truncate text-2xl font-bold tracking-tight text-slate-900 2xl:text-3xl">{value}</p>
          </div>
          <span className={`ml-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>
            <Icon size={21} strokeWidth={2.1} aria-hidden="true" />
          </span>
        </article>
      ))}
    </section>
  );
};

export default AdminStats;