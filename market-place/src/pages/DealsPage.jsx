import React, { useCallback, useEffect, useState } from 'react';
import { Check, Flame, Package, ShoppingCart, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useCart } from '../context/useCart';
import productService from '../services/productService';

const DEAL_FILTERS = [
    { label: 'All Deals', value: 'all' },
    { label: 'Flash Deals', value: 'flash' },
    { label: 'Hot Deals', value: 'hot' },
    { label: 'Daily Deals', value: 'daily' },
];

const getDealType = (product) => {
    const type = String(product.deal_type || product.dealType || '').toLowerCase();
    return DEAL_FILTERS.some((filter) => filter.value === type && type !== 'all') ? type : null;
};

const DealsPage = () => {
    const { addToCart } = useCart();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deals, setDeals] = useState([]);
    const [selectedFilter, setSelectedFilter] = useState('all');
    const [addedId, setAddedId] = useState(null);

    const fetchDeals = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const products = await productService.getProducts();
            const activeDeals = products.flatMap((product) => {
                const originalPrice = Number(product.original_price ?? product.originalPrice);
                const price = Number(product.price);
                if (!Number.isFinite(originalPrice) || !Number.isFinite(price) || originalPrice <= price || price < 0) {
                    return [];
                }
                return [{
                    ...product,
                    originalPrice,
                    discount: Math.round(((originalPrice - price) / originalPrice) * 100),
                    dealType: getDealType(product)
                }];
            });
            setDeals(activeDeals);
        } catch (fetchError) {
            console.error('Unable to fetch active deals:', fetchError);
            setError('Deals could not be loaded. Please try again.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDeals();
    }, [fetchDeals]);

    useEffect(() => {
        if (addedId === null) return undefined;
        const timeout = setTimeout(() => setAddedId(null), 1500);
        return () => clearTimeout(timeout);
    }, [addedId]);

    const filteredDeals = deals.filter((deal) =>
        selectedFilter === 'all' || deal.dealType === selectedFilter
    );

    const handleAddToCart = async (event, deal) => {
        event.preventDefault();
        event.stopPropagation();
        if (Number(deal.stock) <= 0) return;
        try {
            await addToCart({
                id: deal.id,
                name: deal.name,
                price: Number(deal.price),
                image: deal.image,
                quantity: 1
            });
            setAddedId(deal.id);
        } catch (addError) {
            console.error('Unable to add deal to cart:', addError);
            toast.error(addError.message || 'Unable to add this product to your cart.');
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <main className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
            <div className="container mx-auto px-4 py-10">
                <header className="mb-8 rounded-3xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 p-8 text-white shadow-xl md:p-12">
                    <div className="mb-3 flex items-center gap-3">
                        <Flame size={36} aria-hidden="true" />
                        <h1 className="text-3xl font-bold md:text-5xl">Current Deals</h1>
                    </div>
                    <p className="text-lg text-blue-100">
                        Discounts shown here come from current product pricing in the catalog.
                    </p>
                </header>

                {error ? (
                    <section className="rounded-2xl bg-white p-10 text-center shadow-lg">
                        <p className="mb-5 text-gray-700">{error}</p>
                        <button type="button" onClick={fetchDeals} className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700">
                            Retry
                        </button>
                    </section>
                ) : (
                    <>
                        <nav aria-label="Filter deals" className="mb-8 flex flex-wrap gap-3 rounded-2xl bg-white p-5 shadow-lg">
                            {DEAL_FILTERS.map(({ label, value }) => (
                                <button
                                    key={value}
                                    type="button"
                                    aria-pressed={selectedFilter === value}
                                    onClick={() => setSelectedFilter(value)}
                                    className={`rounded-xl px-5 py-3 font-semibold transition-colors ${
                                        selectedFilter === value
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </nav>

                        <section aria-live="polite">
                            <h2 className="mb-5 text-2xl font-bold text-gray-900">
                                {DEAL_FILTERS.find((filter) => filter.value === selectedFilter)?.label} ({filteredDeals.length})
                            </h2>
                            {filteredDeals.length === 0 ? (
                                <div className="rounded-2xl bg-white p-10 text-center shadow-lg">
                                    <Package className="mx-auto mb-4 text-gray-400" size={40} aria-hidden="true" />
                                    <h3 className="text-xl font-semibold text-gray-900">No active deals</h3>
                                    <p className="mt-2 text-gray-600">
                                        No catalog products currently have a valid discounted price.
                                    </p>
                                    <Link to="/products" className="mt-5 inline-block font-semibold text-blue-600 hover:underline">
                                        Browse all products
                                    </Link>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                                    {filteredDeals.map((deal) => {
                                        const isAdded = addedId === deal.id;
                                        return (
                                            <article key={deal.id} className="overflow-hidden rounded-2xl bg-white shadow-lg transition-shadow hover:shadow-xl">
                                                <Link to={`/product/${deal.id}`} className="block">
                                                    <div className="relative">
                                                        {deal.image ? (
                                                            <img src={deal.image} alt={deal.name} className="h-48 w-full object-cover" />
                                                        ) : (
                                                            <div className="flex h-48 items-center justify-center bg-gray-100 text-gray-400">
                                                                <Package size={40} aria-hidden="true" />
                                                            </div>
                                                        )}
                                                        <span className="absolute right-3 top-3 rounded-full bg-red-600 px-3 py-1 text-sm font-bold text-white">
                                                            -{deal.discount}%
                                                        </span>
                                                        {deal.dealType && (
                                                            <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-orange-600 px-3 py-1 text-sm font-bold capitalize text-white">
                                                                {deal.dealType === 'flash' ? <Flame size={15} /> : <TrendingUp size={15} />}
                                                                {deal.dealType} deal
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="p-5">
                                                        <h3 className="mb-2 line-clamp-2 text-lg font-bold text-gray-900">{deal.name}</h3>
                                                        <p className="mb-3 text-sm text-gray-600">{deal.category || deal.category_name || 'Product'}</p>
                                                        <div className="flex items-center gap-3">
                                                            <span className="text-2xl font-bold text-blue-700">${Number(deal.price).toFixed(2)}</span>
                                                            <span className="text-sm text-gray-500 line-through">${deal.originalPrice.toFixed(2)}</span>
                                                        </div>
                                                        <p className={`mt-3 text-sm font-medium ${Number(deal.stock) > 0 ? 'text-green-700' : 'text-red-700'}`}>
                                                            {Number(deal.stock) > 0 ? `${deal.stock} in stock` : 'Out of stock'}
                                                        </p>
                                                    </div>
                                                </Link>
                                                <div className="px-5 pb-5">
                                                    <button
                                                        type="button"
                                                        disabled={Number(deal.stock) <= 0}
                                                        onClick={(event) => handleAddToCart(event, deal)}
                                                        className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold text-white ${
                                                            Number(deal.stock) <= 0 ? 'cursor-not-allowed bg-gray-400' : isAdded ? 'bg-green-600' : 'bg-blue-600 hover:bg-blue-700'
                                                        }`}
                                                    >
                                                        {isAdded ? <Check size={18} /> : <ShoppingCart size={18} />}
                                                        {isAdded ? 'Added' : 'Add to Cart'}
                                                    </button>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            )}
                        </section>
                    </>
                )}
            </div>
        </main>
    );
};

export default DealsPage;
