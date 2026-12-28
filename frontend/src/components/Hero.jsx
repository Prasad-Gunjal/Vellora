import React from 'react';
import { Link } from 'react-router-dom';
import { assets } from '../assets/frontend_assets/assets';

const Hero = () => {
  return (
    <section className="mt-6 rounded-2xl overflow-hidden border border-gray-300 bg-gray-50">
      <div className="flex flex-col-reverse sm:flex-row items-stretch">
        {/* Hero Left Side */}
        <div className="w-full sm:w-1/2 flex items-center justify-center px-6 sm:px-10 lg:px-14 py-12 sm:py-16 bg-white">
          <div className="text-[#414141] max-w-md w-full">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-100 border border-gray-200 text-[11px] font-semibold uppercase tracking-wider text-gray-700 mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-black" />
              Season Sale · Up to 40% Off
            </div>

            <div className="flex items-center gap-2.5 mb-2">
              <span className="w-8 md:w-11 h-[2px] bg-[#414141]" />
              <p className="font-medium text-xs md:text-sm tracking-widest uppercase text-gray-500">
                Our Bestsellers
              </p>
            </div>

            <h1 className="prata-regular text-3xl sm:text-4xl lg:text-5xl leading-tight text-gray-900">
              Latest Arrivals
            </h1>

            <p className="text-sm text-gray-500 mt-4 leading-relaxed">
              Curated everyday essentials crafted with premium fabrics. Enjoy exclusive member offers, fast delivery, and easy 7-day replacements.
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-7">
              <Link
                to="/collection"
                className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-black text-white text-xs sm:text-sm font-semibold uppercase tracking-wider hover:bg-gray-800 transition-colors"
              >
                Shop Now
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                to="/collection"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-gray-300 bg-white text-gray-800 text-xs sm:text-sm font-semibold uppercase tracking-wider hover:border-gray-900 transition-colors"
              >
                View Offers
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-gray-200 text-left">
              <div>
                <p className="text-lg font-bold text-gray-900">40%</p>
                <p className="text-[11px] text-gray-500">Max Discount</p>
              </div>
              <div>
                <p className="text-lg font-bold text-gray-900">7 Days</p>
                <p className="text-[11px] text-gray-500">Easy Replace</p>
              </div>
              <div>
                <p className="text-lg font-bold text-gray-900">100%</p>
                <p className="text-[11px] text-gray-500">Original</p>
              </div>
            </div>
          </div>
        </div>

        {/* Hero Right Side */}
        <div className="w-full sm:w-1/2 relative overflow-hidden bg-gray-100">
          <img
            className="w-full h-full object-cover object-top min-h-[280px] sm:min-h-[420px]"
            src={assets.hero_img}
            alt="Latest Arrivals Collection"
          />
          <div className="hidden sm:flex absolute bottom-5 left-5 right-5 items-center justify-between bg-white/90 backdrop-blur-sm border border-gray-200 rounded-xl px-4 py-3 shadow-sm">
            <div>
              <p className="text-xs font-bold text-gray-900 uppercase tracking-wide">
                Special Offer Live
              </p>
              <p className="text-[11px] text-gray-600">
                Save up to 40% on new season styles · COD Available
              </p>
            </div>
            <Link
              to="/collection"
              className="shrink-0 text-xs font-semibold text-black underline hover:text-gray-600"
            >
              Explore
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
