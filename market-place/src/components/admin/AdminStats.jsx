import React from 'react';

const AdminStats = ({ statsData, loading }) => {
  if (loading) {
    return <div aria-label="Loading platform metrics" className="grid grid-cols-2 animate-pulse divide-x divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white lg:grid-cols-4 lg:divide-y-0">{[1, 2, 3, 4].map(item => <div key={item} className="h-32 bg-slate-50" />)}</div>;
  }

  const stats = [
    { label: 'Total users', value: Number(statsData?.totalUsers || 0).toLocaleString(), detail: 'Registered accounts' },
    { label: 'Active sellers', value: Number(statsData?.activeSellers || 0).toLocaleString(), detail: 'With listed products' },
    { label: 'Products', value: Number(statsData?.totalProducts || 0).toLocaleString(), detail: 'Across the marketplace' },
    { label: 'Platform revenue', value: `ETB ${Number(statsData?.totalRevenue || 0).toLocaleString(undefined, { notation: 'compact', maximumFractionDigits: 1 })}`, detail: 'From recorded orders' }
  ];

  return (
    <section aria-label="Platform metrics" className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="grid grid-cols-2 divide-x divide-y divide-slate-200 lg:grid-cols-4 lg:divide-y-0">
        {stats.map(({ label, value, detail }) => (
          <article key={label} className="min-w-0 p-5 sm:p-6">
            <p className="truncate text-sm font-medium text-slate-500 sm:text-base">{label}</p>
            <p className="mt-2 truncate text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{value}</p>
            <p className="mt-2 text-sm text-slate-500">{detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
};

export default AdminStats;
