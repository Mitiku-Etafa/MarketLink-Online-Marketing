import React, { useEffect, useState } from 'react';
import { Search, MessageCircle, Mail, BookOpen, Shield, ShoppingBag, Truck, CreditCard, ChevronDown, ChevronRight, Send, CheckCircle, HelpCircle, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import contentService from '../services/contentService';
import supportService from '../services/supportService';

const HelpPage = () => {
  const navigate = useNavigate();
  const [helpFaqs, setHelpFaqs] = useState([]);
  const [helpArticles, setHelpArticles] = useState([]);
  const [contentLoading, setContentLoading] = useState(true);
  const [contentError, setContentError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ticketId, setTicketId] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      contentService.getPublishedContent('help_faq'),
      contentService.getPublishedContent('help_article')
    ])
      .then(([faqItems, articles]) => {
        if (active) {
          setHelpFaqs(faqItems);
          setHelpArticles(articles);
        }
      })
      .catch((error) => {
        console.error('Failed to load help content:', error);
        if (active) setContentError('Unable to load help content. Please try again later.');
      })
      .finally(() => {
        if (active) setContentLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const categories = [
    { title: 'My Orders', icon: <ShoppingBag size={24} />, desc: 'Track deliveries, change orders', path: '/orders', color: 'blue' },
    { title: 'Payments', icon: <CreditCard size={24} />, desc: 'Payment methods, refund status', path: '/faq', color: 'purple' },
    { title: 'Shipping', icon: <Truck size={24} />, desc: 'Rates, delivery times', path: '/shipping-info', color: 'green' },
    { title: 'Security', icon: <Shield size={24} />, desc: 'Privacy, password reset', path: '/security', color: 'red' },
  ];

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query.length > 2) {
      const searchableContent = [
        ...helpArticles,
        ...helpFaqs.map(faq => ({
          title: faq.title,
          category: faq.category,
          keywords: `${faq.title} ${faq.body}`
        }))
      ];
      const results = searchableContent.filter(article =>
        article.title.toLowerCase().includes(query.toLowerCase()) ||
        (article.keywords || '').toLowerCase().includes(query.toLowerCase())
      );
      setSearchResults(results);
      setShowResults(true);
    } else {
      setShowResults(false);
    }
  };

  const toggleFaq = (categoryIndex, questionIndex) => {
    const key = `${categoryIndex}-${questionIndex}`;
    setExpandedFaq(expandedFaq === key ? null : key);
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);
    try {
      const result = await supportService.submitMessage(contactForm);
      setTicketId(result.ticketId);
      setFormSubmitted(true);
      setContactForm({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      console.error('Failed to submit support message:', error);
      setFormError(error.response?.data?.message || 'Unable to send your message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getColorClasses = (color) => {
    const colors = {
      blue: { bg: 'bg-blue-50', text: 'text-blue-600', hover: 'hover:bg-blue-100' },
      purple: { bg: 'bg-purple-50', text: 'text-purple-600', hover: 'hover:bg-purple-100' },
      green: { bg: 'bg-green-50', text: 'text-green-600', hover: 'hover:bg-green-100' },
      red: { bg: 'bg-red-50', text: 'text-red-600', hover: 'hover:bg-red-100' },
    };

    return colors[color] || colors.blue;
  };
  const faqGroups = Array.from(new Set(helpFaqs.map(faq => faq.category))).map(category => ({
    category,
    questions: helpFaqs.filter(faq => faq.category === category)
  }));

  return (
    <div className="bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 min-h-screen">
      {/* Search Hero */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 py-24 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 animate-pulse animation-delay-2000"></div>

        <div className="container mx-auto px-4 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 rounded-full text-white text-sm font-bold mb-6 backdrop-blur-sm">
            <Sparkles size={16} className="animate-spin-slow" />
            Help Center
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-white mb-4 tracking-tight">How can we help you?</h1>
          <p className="text-xl text-blue-100 mb-8">Search published help content or send us a support request</p>

          <div className="max-w-3xl mx-auto relative group">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors z-10" size={24} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search for articles, orders, or policies..."
              className="w-full pl-16 pr-8 py-6 bg-white border-2 border-transparent rounded-3xl text-gray-900 text-lg placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:shadow-2xl transition-all"
            />

            {/* Search Results Dropdown */}
            {showResults && (
              <div className="absolute top-full mt-4 w-full bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-in slide-in-from-top-4 duration-300">
                {searchResults.length > 0 ? searchResults.map((result) => (
                  <button
                    key={`${result.category}-${result.title}`}
                    onClick={() => {
                      setShowResults(false);
                      setSearchQuery('');
                    }}
                    className="w-full px-6 py-4 flex items-center gap-4 hover:bg-blue-50 transition-colors text-left border-b border-gray-100 last:border-0"
                  >
                    <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <HelpCircle className="text-blue-600" size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900">{result.title}</h4>
                      <p className="text-sm text-gray-500">{result.category}</p>
                    </div>
                    <ChevronRight className="ml-auto text-gray-400" size={20} />
                  </button>
                )) : (
                  <p className="px-6 py-4 text-left text-gray-600">
                    No published help content matches this search.
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-4 text-sm">
            {helpArticles.slice(0, 4).map((article) => (
              <button
                key={article.id}
                onClick={() => handleSearch(article.title)}
                className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-full text-white font-semibold transition-all backdrop-blur-sm"
              >
                {article.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-16 pb-20 relative z-20">
        {/* Support Options */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-gray-100 group hover:-translate-y-2 hover:shadow-blue-200 transition-all">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 group-hover:rotate-6 transition-all shadow-lg">
              <MessageCircle size={32} className="text-white" />
            </div>
            <h3 className="text-2xl font-black text-gray-900 mb-3">Contact Support</h3>
            <p className="text-gray-600 mb-6 leading-relaxed">Send a support request using the form on this page.</p>
            <button
              onClick={() => document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' })}
              className="w-full px-8 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-2xl font-black hover:shadow-xl transition-all transform hover:scale-105"
            >
              Send a Message
            </button>
          </div>

          <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-gray-100 group hover:-translate-y-2 hover:shadow-purple-200 transition-all">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-fuchsia-500 rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 group-hover:rotate-6 transition-all shadow-lg">
              <HelpCircle size={32} className="text-white" />
            </div>
            <h3 className="text-2xl font-black text-gray-900 mb-3">Frequently Asked Questions</h3>
            <p className="text-gray-600 mb-6 leading-relaxed">Browse published answers to common questions.</p>
            <Link
              to="/faq"
              className="block w-full px-8 py-4 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white rounded-2xl font-black hover:shadow-xl transition-all transform hover:scale-105 text-center"
            >
              Browse FAQs
            </Link>
          </div>

          <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-gray-100 group hover:-translate-y-2 hover:shadow-green-200 transition-all">
            <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-500 rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 group-hover:rotate-6 transition-all shadow-lg">
              <Mail size={32} className="text-white" />
            </div>
            <h3 className="text-2xl font-black text-gray-900 mb-3">Help Topics</h3>
            <p className="text-gray-600 mb-6 leading-relaxed">Browse help topics and their published guidance.</p>
            <a
              href="#help-topics"
              className="block w-full px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-2xl font-black hover:shadow-xl transition-all transform hover:scale-105 text-center"
            >
              Browse Topics
            </a>
          </div>
        </div>

        {/* Browse by Topic */}
        <div id="help-topics" className="max-w-6xl mx-auto mb-20">
          <h2 className="text-4xl font-black text-gray-900 mb-4 text-center">Browse by Topic</h2>
          <p className="text-center text-gray-600 mb-12 text-lg">Quick access to the most common help topics</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat, i) => {
              const colors = getColorClasses(cat.color);
              return (
                <Link
                  key={i}
                  to={cat.path}
                  className={`p-8 bg-white rounded-[2rem] border border-gray-100 hover:shadow-2xl transition-all group ${colors.hover}`}
                >
                  <div className={`${colors.bg} ${colors.text} w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-6 transition-all`}>
                    {cat.icon}
                  </div>
                  <h4 className="text-xl font-black text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">{cat.title}</h4>
                  <p className="text-gray-600 text-sm leading-relaxed mb-4">{cat.desc}</p>
                  <div className="flex items-center gap-2 text-sm font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                    Learn more <ChevronRight size={16} />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto mb-20">
          <h2 className="text-4xl font-black text-gray-900 mb-4 text-center">Frequently Asked Questions</h2>
          <p className="text-center text-gray-600 mb-12 text-lg">Find quick answers to common questions</p>

          {contentLoading ? (
            <p className="text-center text-gray-600" role="status">Loading help content...</p>
          ) : contentError ? (
            <p className="text-center text-red-700" role="alert">{contentError}</p>
          ) : faqGroups.length === 0 ? (
            <p className="text-center text-gray-600 bg-white rounded-2xl p-8">
              No help answers are currently published. Please check back later.
            </p>
          ) : faqGroups.map((category, catIndex) => (
            <div key={catIndex} className="mb-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                <div className="w-1 h-8 bg-gradient-to-b from-blue-600 to-purple-600 rounded-full"></div>
                {category.category}
              </h3>
              <div className="space-y-4">
                {category.questions.map((faq, qIndex) => {
                  const isExpanded = expandedFaq === `${catIndex}-${qIndex}`;
                  return (
                    <div
                      key={faq.id}
                      className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg transition-all"
                    >
                      <button
                        onClick={() => toggleFaq(catIndex, qIndex)}
                        className="w-full px-8 py-6 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                      >
                        <h4 className="font-bold text-gray-900 text-lg pr-4">{faq.title}</h4>
                        <ChevronDown
                          className={`flex-shrink-0 text-blue-600 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
                          size={24}
                        />
                      </button>
                      <div
                        className={`transition-all duration-500 ${isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'} overflow-hidden`}
                      >
                        <div className="px-8 pb-6 pt-2">
                          <div className="pl-4 border-l-4 border-blue-500 text-gray-700 leading-relaxed">
                            {faq.body}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Contact Form */}
        <div className="max-w-4xl mx-auto mb-20">
          <div className="bg-white rounded-[3rem] shadow-2xl p-12 border border-gray-100">
            <h2 className="text-3xl font-black text-gray-900 mb-3 text-center">Still Need Help?</h2>
            <p className="text-center text-gray-600 mb-10">Send a message for the support team to review.</p>

            {formSubmitted ? (
              <div className="text-center py-12 animate-in fade-in zoom-in duration-500">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle size={40} className="text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">Message Sent!</h3>
                <p className="text-gray-600">Your request was saved. Reference: {ticketId}.</p>
                <button
                  type="button"
                  onClick={() => {
                    setFormSubmitted(false);
                    setTicketId(null);
                  }}
                  className="mt-6 text-blue-600 font-semibold hover:text-blue-800"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form id="contact-form" onSubmit={handleContactSubmit} className="space-y-6">
                <p className="text-sm text-gray-500">
                  Your contact details and message will be stored so the support team can review your request.
                </p>
                {formError && <p className="text-sm text-red-700" role="alert">{formError}</p>}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Your Name *</label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      className="w-full px-6 py-4 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Email Address *</label>
                    <input
                      type="email"
                      required
                      maxLength={254}
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      className="w-full px-6 py-4 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                      placeholder="name@example.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Subject *</label>
                  <input
                    type="text"
                    required
                    maxLength={200}
                    value={contactForm.subject}
                    onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                    className="w-full px-6 py-4 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                    placeholder="How can we help you?"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Message *</label>
                  <textarea
                    required
                    minLength={5}
                    maxLength={5000}
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    rows="6"
                    className="w-full px-6 py-4 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all resize-none"
                    placeholder="Please provide as much detail as possible..."
                  ></textarea>
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full px-8 py-5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl font-black text-lg hover:shadow-2xl transition-all transform hover:scale-[1.02] flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-wait"
                >
                  <Send size={20} />
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* User Guides */}
        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-[4rem] p-12 md:p-20 text-white flex flex-col lg:flex-row items-center gap-16 shadow-2xl overflow-hidden relative">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

          <div className="lg:w-1/2 relative z-10">
            <div className="w-24 h-24 bg-white/20 rounded-3xl flex items-center justify-center mb-8 backdrop-blur-sm">
              <BookOpen size={48} className="text-white" />
            </div>
            <h2 className="text-4xl md:text-5xl font-black mb-6 leading-tight">Help and Account Links</h2>
            <p className="text-indigo-100 text-lg mb-8 leading-relaxed">
              Browse approved help answers or visit the account areas relevant to your request.
            </p>
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => navigate('/faq')}
                className="px-10 py-5 bg-white text-indigo-600 rounded-2xl font-black hover:bg-indigo-50 transition-all shadow-xl transform hover:scale-105"
              >
                Buyer Guide
              </button>
              <button
                onClick={() => navigate('/seller/register')}
                className="px-10 py-5 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-2xl font-black border-2 border-white/30 hover:border-white/50 transition-all shadow-xl transform hover:scale-105"
              >
                Seller Center
              </button>
            </div>
          </div>

          <div className="lg:w-1/2 grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10">
            {helpFaqs.slice(0, 4).map((faq) => (
              <div key={faq.id} className="bg-white/10 p-6 rounded-3xl backdrop-blur-sm border border-white/10">
                <div className="flex items-start gap-3 mb-3">
                  <div className="text-blue-300"><HelpCircle size={20} /></div>
                  <h5 className="font-bold text-white">{faq.title}</h5>
                </div>
                <p className="text-indigo-100 text-sm leading-relaxed ml-8">{faq.body}</p>
              </div>
            ))}
            {!contentLoading && !contentError && helpFaqs.length === 0 && (
              <p className="text-indigo-100 sm:col-span-2">Approved help answers will appear here when published.</p>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 4s linear infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
      `}</style>
    </div>
  );
};

export default HelpPage;