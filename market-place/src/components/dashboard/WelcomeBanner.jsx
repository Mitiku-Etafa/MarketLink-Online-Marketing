import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const WelcomeBanner = ({ userName = 'there' }) => {
  const firstName = userName.trim().split(/\s+/)[0] || 'there';

  return (
    <section className="relative isolate mb-6 flex min-h-[150px] flex-col justify-center gap-5 overflow-hidden rounded-[24px] bg-gradient-to-r from-blue-600 via-blue-600 to-blue-500 px-6 py-7 text-white shadow-sm sm:px-8 lg:min-h-[150px] lg:flex-row lg:items-center lg:justify-between lg:px-10">
      <div className="relative z-10">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">Welcome back, {firstName}!</h2>
        <p className="mt-2 max-w-2xl text-sm text-blue-100 sm:text-lg">Track your purchases, manage saved items, and find new deals.</p>
      </div>
      <Link to="/products" className="relative z-10 inline-flex min-h-12 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-white px-5 py-3 font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:self-center">
        Browse products <ArrowRight size={18} aria-hidden="true" />
      </Link>
      <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-28 h-[330px] w-[330px] rounded-full border-[42px] border-white/[0.07]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-4 -top-24 h-[260px] w-[260px] rounded-full border-[28px] border-white/[0.08]" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 right-[18%] h-40 w-40 rounded-full bg-blue-300/20" />
    </section>
  );
};

export default WelcomeBanner;