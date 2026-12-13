import React from 'react';
import { ArrowRight, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';

const brands = [
  { name: 'Apple', category: 'Electronics', description: 'Thoughtful technology for work and everyday life.' },
  { name: 'Samsung', category: 'Electronics', description: 'Discover connected devices and home technology.' },
  { name: 'Sony', category: 'Electronics', description: 'Explore audio, entertainment, and imaging essentials.' },
  { name: 'Nike', category: 'Sports & Fitness', description: 'Find footwear and apparel for every activity.' },
  { name: 'Dyson', category: 'Home & Living', description: 'Explore innovative home and personal care products.' },
  { name: 'Rolex', category: 'Jewelry & Watches', description: 'Browse classic watches and timeless accessories.' },
];

const BrandsPage = () => (
  <div className="min-h-screen bg-gray-50">
    <header className="bg-gradient-to-r from-blue-700 to-purple-700 px-4 py-16 text-center text-white">
      <Tag className="mx-auto mb-4" size={36} aria-hidden="true" />
      <h1 className="text-4xl font-black">Shop by Brand</h1>
      <p className="mx-auto mt-3 max-w-2xl text-blue-100">
        Explore popular brands and find products from the names you trust.
      </p>
    </header>
    <main className="container mx-auto grid gap-6 px-4 py-12 sm:grid-cols-2 lg:grid-cols-3">
      {brands.map((brand) => (
        <Link
          key={brand.name}
          to={`/search?q=${encodeURIComponent(brand.name)}`}
          className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <Tag size={26} aria-hidden="true" />
          </div>
          <p className="text-sm font-bold uppercase tracking-wide text-blue-600">{brand.category}</p>
          <div className="mt-2 flex items-center justify-between">
            <h2 className="text-2xl font-black text-gray-900">{brand.name}</h2>
            <ArrowRight className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-blue-600" size={20} aria-hidden="true" />
          </div>
          <p className="mt-3 text-gray-600">{brand.description}</p>
        </Link>
      ))}
    </main>
  </div>
);

export default BrandsPage;
