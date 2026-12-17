import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Package, Star } from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import productService from '../services/productService';

const ProductAnalyticsPage = () => {
  const { productId } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    productService.getProducts()
      .then((data) => {
        if (active) setProducts(data);
      })
      .catch((loadError) => {
        console.error('Failed to load product analytics:', loadError);
        if (active) setError('Product insights could not be loaded. Please try again later.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const selectedProduct = useMemo(
    () => products.find((product) => String(product.id) === productId),
    [productId, products]
  );

  if (loading) {
    return <div className="flex min-h-[50vh] items-center justify-center"><LoadingSpinner /></div>;
  }

  if (error) {
    return <main className="p-8 text-center text-red-700">{error}</main>;
  }

  if (productId && !selectedProduct) {
    return (
      <main className="mx-auto max-w-3xl p-8 text-center">
        <Package className="mx-auto mb-4 text-gray-400" size={40} aria-hidden="true" />
        <h1 className="text-2xl font-bold text-gray-900">Product analytics unavailable</h1>
        <p className="mt-2 text-gray-600">This product is no longer available in the catalog.</p>
        <Link className="mt-6 inline-flex items-center gap-2 font-semibold text-blue-600" to="/analytics/products">
          <ArrowLeft size={18} aria-hidden="true" /> All product insights
        </Link>
      </main>
    );
  }

  const ratedProducts = products.filter((product) => Number.isFinite(Number(product.rating)));
  const averageRating = ratedProducts.length
    ? (ratedProducts.reduce((total, product) => total + Number(product.rating), 0) / ratedProducts.length).toFixed(1)
    : 'N/A';
  const stockCount = products.reduce((total, product) => total + Math.max(0, Number(product.stock) || 0), 0);

  return (
    <main className="min-h-screen bg-[#f8faf9] p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        {selectedProduct ? (
          <>
            <Link className="mb-6 inline-flex items-center gap-2 font-semibold text-blue-600" to="/analytics/products">
              <ArrowLeft size={18} aria-hidden="true" /> All product insights
            </Link>
            <h1 className="text-3xl font-black text-gray-900">{selectedProduct.name}</h1>
            <p className="mt-2 text-gray-600">Product performance snapshot</p>
            <div className="mt-8 grid gap-5 sm:grid-cols-3">
              <Metric label="Price" value={`$${Number(selectedProduct.price).toFixed(2)}`} />
              <Metric label="Available stock" value={Number(selectedProduct.stock) || 0} />
              <Metric label="Customer rating" value={selectedProduct.rating ? `${selectedProduct.rating} / 5` : 'Not rated'} icon />
            </div>
            <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900">Catalog details</h2>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <Detail label="Category" value={selectedProduct.category || 'Uncategorized'} />
                <Detail label="Product ID" value={selectedProduct.id} />
              </dl>
            </div>
          </>
        ) : (
          <>
            <h1 className="text-3xl font-black text-gray-900">Product Analytics</h1>
            <p className="mt-2 text-gray-600">A snapshot of ratings and inventory in the current catalog.</p>
            <div className="mt-8 grid gap-5 sm:grid-cols-3">
              <Metric label="Catalog products" value={products.length} />
              <Metric label="Average rating" value={averageRating} icon />
              <Metric label="Units in stock" value={stockCount} />
            </div>
            <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900">Products</h2>
              {products.length ? (
                <ul className="mt-4 divide-y divide-gray-100">
                  {products.map((product) => (
                    <li key={product.id}>
                      <Link
                        className="flex items-center justify-between gap-4 py-4 hover:text-blue-700"
                        to={`/analytics/products/${encodeURIComponent(product.id)}`}
                      >
                        <span className="font-semibold">{product.name}</span>
                        <span className="text-sm text-gray-500">
                          {product.rating ? `${product.rating} / 5 rating` : 'Not rated'}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-4 text-gray-600">No catalog products are available.</p>}
            </section>
          </>
        )}
      </div>
    </main>
  );
};

const Metric = ({ label, value, icon = false }) => (
  <div className="rounded-2xl bg-white p-6 shadow-sm">
    <p className="text-sm font-semibold text-gray-500">{label}</p>
    <p className="mt-2 flex items-center gap-2 text-3xl font-black text-gray-900">
      {icon && <Star size={22} className="text-amber-500" aria-hidden="true" />}
      {value}
    </p>
  </div>
);

const Detail = ({ label, value }) => (
  <div>
    <dt className="text-sm font-semibold text-gray-500">{label}</dt>
    <dd className="mt-1 font-medium text-gray-900">{value}</dd>
  </div>
);

export default ProductAnalyticsPage;
