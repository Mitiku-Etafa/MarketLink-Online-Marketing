// src/pages/FAQPage.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import contentService from '../services/contentService';

const ITEMS_PER_PAGE = 5;

const FAQPage = () => {
  const [allFAQs, setAllFAQs] = useState([]);
  const [tips, setTips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [openItems, setOpenItems] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.all([
      contentService.getPublishedContent('faq'),
      contentService.getPublishedContent('help_tip')
    ])
      .then(([items, publishedTips]) => {
        if (active) {
          setAllFAQs(items.map(item => ({
            id: item.id,
            category: item.category,
            question: item.title,
            answer: item.body
          })));
          setTips(publishedTips);
        }
      })
      .catch((error) => {
        console.error('Failed to load FAQs:', error);
        if (active) setLoadError('Unable to load FAQs. Please try again later.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const toggleFAQ = (id) => {
    setOpenItems(prev =>
      prev.includes(id)
        ? prev.filter(itemId => itemId !== id)
        : [...prev, id]
    );
  };

  const categories = [
    { id: 'all', name: 'All Questions' },
    { id: 'account', name: 'Account' },
    { id: 'buying', name: 'Buying' },
    { id: 'selling', name: 'Selling' },
    { id: 'payments', name: 'Payments' },
    { id: 'shipping', name: 'Shipping' },
    { id: 'returns', name: 'Returns' },
  ].map(category => ({
    ...category,
    count: category.id === 'all'
      ? allFAQs.length
      : allFAQs.filter(faq => faq.category === category.id).length
  }));

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredFAQs = allFAQs.filter(faq => {
    const matchesCategory = activeCategory === 'all' || faq.category === activeCategory;
    const matchesSearch = !normalizedQuery
      || faq.question.toLowerCase().includes(normalizedQuery)
      || faq.answer.toLowerCase().includes(normalizedQuery);

    return matchesCategory && matchesSearch;
  });

  const totalPages = Math.ceil(filteredFAQs.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedFAQs = filteredFAQs.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const popularQuestions = allFAQs.slice(0, 5).map((faq) => ({
    id: faq.id,
    question: faq.question,
    category: faq.category,
    faqId: faq.id
  }));

  const handleCategoryChange = (categoryId) => {
    setActiveCategory(categoryId);
    setCurrentPage(1);
  };

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
    setCurrentPage(1);
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  const handlePopularQuestionClick = (item) => {
    setActiveCategory(item.category);
    setSearchQuery('');
    setCurrentPage(1);
    setOpenItems([item.faqId]);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="container mx-auto px-4 py-12 md:py-16">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
              Frequently Asked Questions
            </h1>
            <p className="text-lg md:text-xl text-indigo-100 mb-6">
              Find quick answers to common questions about our marketplace
            </p>
            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-col sm:flex-row gap-3 justify-center"
            >
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search questions..."
                className="flex-1 max-w-md px-6 py-3 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCurrentPage(1);
                  }}
                  className="px-4 py-3 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-indigo-50 transition-colors"
                  aria-label="Clear search"
                >
                  Clear
                </button>
              )}
              <button
                type="submit"
                className="px-8 py-3 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-indigo-50 transition-colors"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar - Categories */}
          <div className="lg:col-span-1">
            <div className="sticky top-6">
              {/* Categories */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Categories</h3>
                <div className="space-y-2">
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => handleCategoryChange(category.id)}
                      aria-pressed={activeCategory === category.id}
                      className={`w-full flex items-center justify-between p-3 rounded-lg transition-all ${
                        activeCategory === category.id
                          ? 'bg-indigo-50 text-indigo-600 border border-indigo-200'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                      }`}
                    >
                      <span className="font-medium">{category.name}</span>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        activeCategory === category.id
                          ? 'bg-indigo-100 text-indigo-600'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {category.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Popular Questions */}
              <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-100 p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Questions to Explore</h3>
                <div className="space-y-3">
                  {popularQuestions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handlePopularQuestionClick(item)}
                      className="w-full text-left p-3 bg-white rounded-lg border border-gray-200 hover:border-indigo-300 hover:shadow-sm transition-all"
                    >
                      <p className="font-medium text-gray-800 text-sm mb-1">{item.question}</p>
                      <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">
                        {item.category}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Help Card */}
              <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
                <div className="text-4xl mb-4">❓</div>
                <h4 className="font-bold text-gray-800 mb-2">Still have questions?</h4>
                <p className="text-gray-600 text-sm mb-4">
                  Can't find what you're looking for?
                </p>
                <Link
                  to="/help"
                  className="inline-block w-full py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Contact Support
                </Link>
              </div>
            </div>
          </div>

          {/* Main Content - FAQs */}
          <div className="lg:col-span-3">
            {/* Stats Bar */}
            <div className="mb-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">
                    {categories.find(c => c.id === activeCategory)?.name}
                  </h2>
                  <p className="text-gray-600">
                    {filteredFAQs.length} {searchQuery ? 'matching questions' : 'questions in this category'}
                  </p>
                </div>
                <div className="flex items-center space-x-4">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Print FAQ
                  </button>
                  <Link to="/help" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
                    Ask New Question
                  </Link>
                </div>
              </div>
            </div>

            {/* FAQ List */}
            <div className="space-y-4">
              {loading ? (
                <p className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-600" role="status">
                  Loading FAQs...
                </p>
              ) : loadError ? (
                <p className="bg-white rounded-xl border border-red-200 p-8 text-center text-red-700" role="alert">
                  {loadError}
                </p>
              ) : filteredFAQs.length > 0 ? (
                paginatedFAQs.map((faq) => (
                  <div
                    key={faq.id}
                    className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-all hover:shadow-md"
                  >
                    <button
                      onClick={() => toggleFAQ(faq.id)}
                      className="w-full p-6 text-left flex items-start justify-between hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <span className="px-3 py-1 bg-indigo-100 text-indigo-600 text-xs font-medium rounded-full">
                            {faq.category.charAt(0).toUpperCase() + faq.category.slice(1)}
                          </span>
                          <span className="text-sm text-gray-500">FAQ #{faq.id}</span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800">
                          {faq.question}
                        </h3>
                      </div>
                      <div className="ml-4">
                        <svg
                          className={`w-6 h-6 text-gray-400 transform transition-transform ${
                            openItems.includes(faq.id) ? 'rotate-180' : ''
                          }`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </button>
                    
                    {openItems.includes(faq.id) && (
                      <div className="px-6 pb-6 border-t border-gray-100 pt-4">
                        <div className="prose max-w-none">
                          <p className="text-gray-600">{faq.answer}</p>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                  <div className="text-5xl mb-6">🔍</div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">
                    {allFAQs.length === 0 ? 'No FAQs are currently published.' : 'No questions found'}
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {allFAQs.length === 0
                      ? 'Please check back later for approved answers.'
                      : 'Try selecting a different category or searching for specific terms.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory('all');
                      setSearchQuery('');
                      setCurrentPage(1);
                    }}
                    className="px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    View All Questions
                  </button>
                </div>
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex justify-center">
                <nav className="flex items-center space-x-2">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => handlePageChange(currentPage - 1)}
                    className={`px-4 py-2 border border-gray-300 rounded-lg transition-colors ${
                      currentPage === 1
                        ? 'text-gray-400 bg-gray-100 cursor-not-allowed'
                        : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    ← Previous
                  </button>

                  {Array.from({ length: totalPages }, (_, index) => {
                    const pageNumber = index + 1;
                    const isActive = currentPage === pageNumber;

                    return (
                      <button
                        key={pageNumber}
                        type="button"
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => handlePageChange(pageNumber)}
                        className={`px-4 py-2 rounded-lg transition-colors ${
                          isActive
                            ? 'bg-indigo-600 text-white'
                            : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {pageNumber}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() => handlePageChange(currentPage + 1)}
                    className={`px-4 py-2 border border-gray-300 rounded-lg transition-colors ${
                      currentPage === totalPages
                        ? 'text-gray-400 bg-gray-100 cursor-not-allowed'
                        : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    Next →
                  </button>
                </nav>
              </div>
            )}

            {/* Contact Section */}
            <div className="mt-12 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl border border-indigo-100 p-8">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">
                    Still need help?
                  </h3>
                  <p className="text-gray-600">
                    Send a support request using the contact form.
                  </p>
                </div>
                <Link
                  to="/help"
                  className="px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Contact Support
                </Link>
              </div>
            </div>

            {tips.length > 0 && (
              <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                {tips.map(tip => (
                  <div key={tip.id} className="bg-white rounded-xl border border-gray-200 p-6">
                    <h4 className="font-bold text-gray-800 mb-2">{tip.title}</h4>
                    <p className="text-gray-600 text-sm">{tip.body}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQPage;