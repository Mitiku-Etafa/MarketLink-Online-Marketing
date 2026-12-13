// src/pages/CategoriesPage.jsx
import React, { useEffect, useState } from 'react';
import CategoryGrid from '../components/home/CategoryGrid';
import productService from '../services/productService';

const CategoriesPage = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let active = true;

        productService.getCategories()
            .then(data => {
                if (active) setCategories(data);
            })
            .catch(fetchError => {
                console.error('Failed to load categories:', fetchError);
                if (active) setError('Could not load categories. Please try again later.');
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    return (
        <>
            {/* SEO block removed – add Helmet package if needed */}

            {/* Page container – premium background & animation */}
            <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 py-12 relative overflow-hidden">
                {/* Animated blobs for visual flair */}
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-10 left-10 w-72 h-72 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />
                    <div className="absolute bottom-20 right-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    {/* Hero section */}
                    <div className="text-center mb-12">
                        <h1 className="text-5xl md:text-6xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                            Browse All Categories
                        </h1>
                        <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
                            Explore the categories available in our product catalog.
                        </p>
                    </div>

                    {/* Category grid – shows a loading spinner while data loads */}
                    <CategoryGrid categories={categories} loading={loading} error={error} />
                </div>
            </div>
        </>
    );
};

export default CategoriesPage;
