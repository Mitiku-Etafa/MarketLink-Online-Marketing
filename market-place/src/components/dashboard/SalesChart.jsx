import { useMemo } from 'react';

const getMonthlySpending = (orders) => {
  const now = new Date();
  const buckets = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 6 + index, 1);
    return {
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: date.toLocaleDateString(undefined, { month: 'short' }),
      amount: 0
    };
  });
  const bucketIndex = new Map(buckets.map((bucket, index) => [bucket.key, index]));

  orders.forEach(order => {
    const date = new Date(order.created_at);
    if (Number.isNaN(date.getTime())) return;
    const index = bucketIndex.get(`${date.getFullYear()}-${date.getMonth()}`);
    if (index !== undefined) buckets[index].amount += Number(order.total_amount || 0);
  });

  return buckets;
};

const SalesChart = ({ orders = [] }) => {
  const chartData = useMemo(() => getMonthlySpending(orders), [orders]);
  const maxAmount = Math.max(1, ...chartData.map(bucket => bucket.amount));
  const totalAmount = chartData.reduce((sum, bucket) => sum + bucket.amount, 0);

  return (
    <section className="rounded-[22px] border border-[#e5ecf8] bg-white p-5 shadow-[0_1px_2px_rgba(20,40,80,0.02)] sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">Spending overview</h2>
          <p className="mt-1 text-sm text-slate-500">Your purchases over the last 7 months</p>
        </div>
        <span className="rounded-xl bg-blue-50 px-4 py-2 text-sm font-medium text-slate-600">Last 7 months</span>
      </div>
      <div className="mt-5 flex flex-wrap gap-6">
        <div><p className="text-2xl font-bold text-slate-900">ETB {totalAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}</p><p className="text-sm text-slate-500">Total in this period</p></div>
        <div><p className="text-2xl font-bold text-slate-900">{orders.length.toLocaleString()}</p><p className="text-sm text-slate-500">Orders all time</p></div>
      </div>
      <div className="relative mt-5 h-[220px]" role="img" aria-label="Monthly spending chart for the last seven months">
        <div className="absolute inset-0 flex flex-col justify-between pb-7 pt-2" aria-hidden="true">{[0, 1, 2, 3, 4].map(line => <div key={line} className="border-t border-[#e8eef8]" />)}</div>
        <div className="absolute inset-x-3 bottom-7 top-2 grid grid-cols-7 items-end gap-2 sm:gap-4">
          {chartData.map(bucket => {
            const height = bucket.amount ? Math.max(5, (bucket.amount / maxAmount) * 100) : 0;
            return <div key={bucket.key} className="flex h-full items-end justify-center"><div title={`${bucket.label}: ETB ${bucket.amount.toLocaleString()}`} className={`w-full max-w-14 rounded-t-xl transition-[height] ${bucket.amount === maxAmount && bucket.amount > 0 ? 'bg-blue-600' : 'bg-blue-200'}`} style={{ height: `${height}%` }} /></div>;
          })}
        </div>
        <div className="absolute inset-x-0 bottom-0 grid grid-cols-7 text-center text-xs text-slate-500 sm:text-sm">{chartData.map(bucket => <span key={bucket.key}>{bucket.label}</span>)}</div>
      </div>
      {orders.length === 0 && <p className="mt-3 text-sm text-slate-500">Your spending history will appear here after your first order.</p>}
    </section>
  );
};

export default SalesChart;