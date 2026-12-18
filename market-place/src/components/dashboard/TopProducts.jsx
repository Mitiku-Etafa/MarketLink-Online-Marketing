import { useMemo } from 'react';
import { Link } from 'react-router-dom';

const TopProducts = ({ orders = [] }) => {
  const products = useMemo(() => {
    const totals = new Map();
    orders.forEach(order => (order.products || []).forEach(item => {
      const id = item.product_id || item.productId || item.id;
      if (!id) return;
      const product = totals.get(String(id)) || {
        id,
        name: item.name || 'Unavailable product',
        image: item.image_url || item.image,
        quantity: 0
      };
      product.quantity += Number(item.quantity || 0);
      totals.set(String(id), product);
    }));
    return [...totals.values()].sort((left, right) => right.quantity - left.quantity).slice(0, 4);
  }, [orders]);
  const maxQuantity = Math.max(1, ...products.map(product => product.quantity));

  if (products.length === 0) {
    return <p className="px-6 py-10 text-sm text-slate-500">Products from your orders will appear here.</p>;
  }

  return (
    <ul className="divide-y divide-slate-100 px-5 sm:px-6">
      {products.map((product, index) => (
        <li key={product.id}>
          <Link to={`/product/${product.id}`} className="group flex items-center gap-3 py-4 sm:gap-4">
            {product.image ? <img src={product.image} alt="" className="h-11 w-11 shrink-0 rounded-xl bg-slate-100 object-cover" /> : <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-bold text-white ${['bg-blue-600', 'bg-amber-700', 'bg-violet-600', 'bg-cyan-700'][index % 4]}`} aria-hidden="true">{product.name.charAt(0).toUpperCase()}</span>}
            <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-slate-900 group-hover:text-blue-700">{product.name}</span><span className="mt-1 block text-sm text-slate-500">{product.quantity.toLocaleString()} purchased</span></span>
            <span className="hidden w-24 shrink-0 overflow-hidden rounded-full bg-slate-100 sm:block"><span className="block h-2 rounded-full bg-blue-600" style={{ width: `${Math.max(4, (product.quantity / maxQuantity) * 100)}%` }} /></span>
          </Link>
        </li>
      ))}
    </ul>
  );
};

export default TopProducts;