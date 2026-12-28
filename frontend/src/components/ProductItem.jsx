import React, { useContext } from 'react';
import { ShopContext } from '../context/ShopContext';
import { Link } from 'react-router-dom';
import { getProductPricing } from '../utils/productPricing';
import { averageRating, getProductReviews } from '../data/productReviews';

const ProductItem = ({ id, image, name, price, size, sizes, bestseller, discount }) => {
  const { currency } = useContext(ShopContext);
  const productSizes = size || sizes || [];
  const imgSrc = Array.isArray(image) ? image[0] : image;
  const pricing = getProductPricing({ _id: id, name, price, discount });
  const rating = averageRating(getProductReviews({ _id: id, name }));

  const handleClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Link
      to={`/product/${id}`}
      onClick={handleClick}
      className="group flex flex-col bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-gray-400 hover:shadow-md transition-all duration-300 cursor-pointer"
    >
      {/* Image Container */}
      <div className="relative overflow-hidden bg-gray-50 aspect-[4/5]">
        <img
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          src={imgSrc}
          alt={name}
          loading="lazy"
        />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 items-start">
          {pricing.discountPercent > 0 && (
            <span className="px-2 py-0.5 rounded bg-black text-white text-[10px] font-bold tracking-wide uppercase shadow-2xs">
              -{pricing.discountPercent}% OFF
            </span>
          )}
          {(bestseller === true || bestseller === 'true') && (
            <span className="px-2 py-0.5 rounded bg-white/95 text-gray-900 border border-gray-200 text-[10px] font-semibold uppercase tracking-wide">
              Bestseller
            </span>
          )}
        </div>
      </div>

      {/* Product Info */}
      <div className="p-3.5 flex flex-col flex-1 justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-gray-900 line-clamp-2 leading-snug group-hover:underline">
            {name}
          </p>

          <div className="flex items-center gap-1.5 mt-1.5">
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-gray-900 text-white text-[10px] font-bold leading-none">
              {rating.toFixed(1)}
              <span>★</span>
            </span>
            <span className="text-[11px] text-gray-400">
              {pricing.offerLabel}
            </span>
          </div>
        </div>

        <div className="pt-1">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-base font-bold text-gray-900">
              {currency}
              {pricing.price}
            </span>
            {pricing.mrp > pricing.price && (
              <span className="text-xs text-gray-400 line-through">
                {currency}
                {pricing.mrp}
              </span>
            )}
            {pricing.discountPercent > 0 && (
              <span className="text-[11px] font-semibold text-emerald-700">
                Save {currency}
                {pricing.savings}
              </span>
            )}
          </div>

          {productSizes.length > 0 && (
            <p className="text-[11px] text-gray-500 mt-1 truncate">
              Sizes: {productSizes.join(', ')}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductItem;
