import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-blue-600">404 - Page not found</p>
      <h1 className="mt-3 text-4xl font-black text-gray-900">We couldn’t find that page</h1>
      <p className="mt-3 max-w-xl text-gray-600">The address may be outdated, or the page may have moved.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700" to="/">
          Go to homepage
        </Link>
        <Link className="rounded-lg border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50" to="/products">
          Browse products
        </Link>
      </div>
    </main>
  );
};

export default NotFoundPage;
