import React from 'react';
import { Link } from 'react-router-dom';
import Hero from '../components/Hero';
import LatestCollection from '../components/LatestCollection';
import BestSeller from '../components/BestSeller';
import OurPolicy from '../components/OurPolicy';
import NewsLetterBox from '../components/NewsLetterBox';

const Home = () => {
  return (
    <div>
      <Hero />

      {/* Offers & Highlights Strip */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to="/collection"
          className="group p-5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-black hover:text-white hover:border-black transition-all duration-300 flex items-center justify-between"
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 group-hover:text-gray-300">
              Limited Time Offer
            </p>
            <p className="text-lg font-bold mt-0.5">Up to 40% Off</p>
            <p className="text-xs text-gray-500 group-hover:text-gray-300 mt-0.5">
              On selected apparel & essentials
            </p>
          </div>
          <span className="text-xl transition-transform group-hover:translate-x-1">→</span>
        </Link>

        <Link
          to="/collection"
          className="group p-5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-black hover:text-white hover:border-black transition-all duration-300 flex items-center justify-between"
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 group-hover:text-gray-300">
              Card & Online Deals
            </p>
            <p className="text-lg font-bold mt-0.5">Extra 10% Instant Off</p>
            <p className="text-xs text-gray-500 group-hover:text-gray-300 mt-0.5">
              Pay securely via Stripe checkout
            </p>
          </div>
          <span className="text-xl transition-transform group-hover:translate-x-1">→</span>
        </Link>

        <Link
          to="/collection"
          className="group p-5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-black hover:text-white hover:border-black transition-all duration-300 flex items-center justify-between"
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 group-hover:text-gray-300">
              Hassle-Free Shopping
            </p>
            <p className="text-lg font-bold mt-0.5">Flat ₹400 Delivery</p>
            <p className="text-xs text-gray-500 group-hover:text-gray-300 mt-0.5">
              COD & 7-day replacement included
            </p>
          </div>
          <span className="text-xl transition-transform group-hover:translate-x-1">→</span>
        </Link>
      </div>

      <LatestCollection />

      {/* Editorial Promo Banner */}
      <section className="my-14 rounded-2xl border border-gray-900 bg-black text-white px-6 sm:px-12 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-400 mb-2">
            Festive & Seasonal Deals
          </p>
          <h2 className="prata-regular text-2xl sm:text-4xl leading-snug">
            Elevate Your Wardrobe Without Overpaying
          </h2>
          <p className="text-sm text-gray-300 mt-2.5 leading-relaxed">
            Discover verified customer reviews with real photos, clear size options, and transparent savings on every piece.
          </p>
        </div>
        <Link
          to="/collection"
          className="shrink-0 px-8 py-3.5 rounded-lg bg-white text-black text-xs sm:text-sm font-bold uppercase tracking-wider hover:bg-gray-200 transition-colors"
        >
          Explore Collection
        </Link>
      </section>

      <BestSeller />
      <OurPolicy />
      <NewsLetterBox />
    </div>
  );
};

export default Home;
