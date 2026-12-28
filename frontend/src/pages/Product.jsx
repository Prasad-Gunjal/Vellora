import React, { useContext, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { ShopContext } from '../context/ShopContext';
import { assets } from '../assets/frontend_assets/assets';
import RelatedProducts from '../components/RelatedProducts';
import ProductReviews from '../components/ProductReviews';
import { averageRating, getProductReviews } from '../data/productReviews';
import {
  getExpectedDeliveryDate,
  getProductOffers,
  getProductPricing,
} from '../utils/productPricing';

const Product = () => {
  const { productId } = useParams();
  const { products, currency, addToCart, delivery_fee, backend_Url, navigate } =
    useContext(ShopContext);

  const [productData, setProductData] = useState(null);
  const [image, setImage] = useState('');
  const [size, setSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [userReviews, setUserReviews] = useState([]);

  useEffect(() => {
    const found = products.find((item) => item._id === productId);
    if (found) {
      setProductData(found);
      setImage(found.image?.[0] || '');
      setSize('');
      setQuantity(1);
      setActiveTab('description');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [productId, products]);

  useEffect(() => {
    if (!productId) return;
    let active = true;
    axios
      .get(`${backend_Url}/api/review/${productId}`)
      .then((res) => {
        if (active && res.data?.success) {
          const formatted = (res.data.reviews || []).map((r) => ({
            ...r,
            id: r._id,
            date: r.createdAt
              ? new Date(r.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : 'Just now',
          }));
          setUserReviews(formatted);
        }
      })
      .catch(() => {
        if (active) setUserReviews([]);
      });
    return () => {
      active = false;
    };
  }, [productId, backend_Url]);

  const reviews = useMemo(() => {
    const starter = getProductReviews(productData);
    return [...userReviews, ...starter];
  }, [userReviews, productData]);

  const avgRating = averageRating(reviews);
  const roundedRating = Math.round(avgRating);
  const pricing = useMemo(
    () => getProductPricing(productData),
    [productData]
  );
  const offers = useMemo(
    () => getProductOffers(pricing, delivery_fee, currency),
    [pricing, delivery_fee, currency]
  );

  const handleReviewAdded = (newReview) => {
    setUserReviews((prev) => [
      {
        ...newReview,
        id: newReview._id,
        date: newReview.createdAt
          ? new Date(newReview.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })
          : 'Just now',
      },
      ...prev,
    ]);
  };

  const handleBuyNow = async () => {
    const added = await addToCart(productData._id, size, quantity);
    if (added) {
      navigate('/order');
    }
  };

  if (!productData) {
    return (
      <div className="border-t border-gray-200 pt-14 pb-24 min-h-[60vh] flex items-center justify-center">
        <p className="text-sm text-gray-500">Loading product details...</p>
      </div>
    );
  }

  const productImages = Array.isArray(productData.image)
    ? productData.image
    : [productData.image];

  return (
    <div className="border-t border-gray-200 pt-6 pb-20">
      {/* Breadcrumbs */}
      <nav className="flex flex-wrap items-center gap-2 text-xs text-gray-500 mb-6">
        <Link to="/" className="hover:text-black">
          Home
        </Link>
        <span>/</span>
        <Link to="/collection" className="hover:text-black">
          {productData.category || 'Collection'}
        </Link>
        <span>/</span>
        <span className="text-gray-900 font-medium truncate max-w-[260px]">
          {productData.name}
        </span>
      </nav>

      {/* Main Amazon-style 3-Zone Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Thumbnails + Main Product Image */}
        <div className="lg:col-span-5 flex flex-col-reverse sm:flex-row gap-3">
          {/* Thumbnail Rail */}
          <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:w-20 shrink-0">
            {productImages.map((img, index) => (
              <button
                type="button"
                key={index}
                onClick={() => setImage(img)}
                className={`w-16 h-20 sm:w-20 sm:h-24 rounded-lg border-2 overflow-hidden bg-gray-50 shrink-0 cursor-pointer transition-all ${
                  image === img
                    ? 'border-black shadow-xs'
                    : 'border-gray-200 hover:border-gray-400'
                }`}
              >
                <img
                  src={img}
                  alt={`Thumbnail ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>

          {/* Main Image */}
          <div className="relative flex-1 bg-gray-50 border border-gray-200 rounded-2xl overflow-hidden flex items-center justify-center aspect-[4/5]">
            <img
              className="w-full h-full object-cover"
              src={image || productImages[0]}
              alt={productData.name}
            />
            {pricing.discountPercent > 0 && (
              <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-md bg-black text-white text-xs font-bold tracking-wide uppercase shadow-sm">
                -{pricing.discountPercent}% OFF
              </span>
            )}
          </div>
        </div>

        {/* Center: Details, Offers, Size, Quantity */}
        <div className="lg:col-span-4 space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                {productData.category}
                {productData.subCategory ? ` · ${productData.subCategory}` : ''}
              </span>
              {(productData.bestseller === true || productData.bestseller === 'true') && (
                <span className="px-2 py-0.5 rounded bg-gray-900 text-white text-[10px] font-semibold uppercase tracking-wide">
                  Bestseller
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 leading-tight">
              {productData.name}
            </h1>

            <div className="flex flex-wrap items-center gap-2 mt-2.5">
              <span className="text-sm font-semibold text-gray-900">
                {avgRating.toFixed(1)}
              </span>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <img
                    key={star}
                    src={star <= roundedRating ? assets.star_icon : assets.star_dull_icon}
                    className="w-4 h-4"
                    alt=""
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('reviews');
                  document
                    .getElementById('product-tabs-section')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="text-xs font-medium text-gray-600 hover:text-black underline cursor-pointer"
              >
                {reviews.length} customer reviews
              </button>
            </div>
          </div>

          <hr className="border-gray-200" />

          {/* Pricing & Discount Block */}
          <div className="space-y-1.5">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded bg-gray-900 text-white text-[11px] font-semibold uppercase tracking-wide">
              {pricing.offerLabel}
            </span>
            <div className="flex items-baseline gap-2.5 flex-wrap pt-1">
              <span className="text-2xl font-bold text-red-600">
                -{pricing.discountPercent}%
              </span>
              <span className="text-3xl font-bold text-gray-900">
                {currency}
                {pricing.price}
              </span>
            </div>
            <p className="text-xs text-gray-500">
              M.R.P.:{' '}
              <span className="line-through text-gray-400">
                {currency}
                {pricing.mrp}
              </span>{' '}
              <span className="font-semibold text-emerald-700 ml-1">
                (You save {currency}
                {pricing.savings})
              </span>
            </p>
            <p className="text-[11px] text-gray-500">Inclusive of all taxes</p>
          </div>

          {/* Available Offers Box */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-900 flex items-center gap-1.5">
              <span>🏷</span> Available Offers
            </p>
            <ul className="space-y-2">
              {offers.map((offer, i) => (
                <li key={i} className="text-xs text-gray-700 leading-relaxed flex items-start gap-2">
                  <span className="shrink-0 mt-0.5 px-1.5 py-0.5 rounded bg-white border border-gray-300 text-[10px] font-bold text-gray-900">
                    {offer.badge}
                  </span>
                  <span>{offer.text}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Size Selection */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-800">
                Select Size {size && <span className="text-gray-500 font-normal ml-1">— {size}</span>}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {(productData.sizes || []).map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => setSize(item)}
                  className={`min-w-[48px] px-4 py-2 border rounded-lg text-sm font-semibold cursor-pointer transition-all ${
                    item === size
                      ? 'bg-black text-white border-black shadow-xs'
                      : 'bg-white text-gray-800 border-gray-300 hover:border-black'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <p className="text-sm text-gray-600 leading-relaxed">
            {productData.description}
          </p>
        </div>

        {/* Right: Amazon-style Buy Box (Delivery, Replacement, Quantity, CTAs) */}
        <div className="lg:col-span-3 lg:sticky lg:top-6">
          <div className="bg-white border border-gray-300 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-bold text-gray-900">
                {currency}
                {pricing.price * quantity}
              </span>
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                In Stock
              </span>
            </div>

            {/* Delivery Info */}
            <div className="space-y-2.5 text-xs text-gray-700 border-t border-b border-gray-200 py-3.5">
              <div className="flex items-start gap-2.5">
                <svg className="w-4 h-4 text-gray-900 mt-0.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="1" y="3" width="15" height="13" />
                  <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                  <circle cx="5.5" cy="18.5" r="2.5" />
                  <circle cx="18.5" cy="18.5" r="2.5" />
                </svg>
                <div>
                  <p className="font-semibold text-gray-900">
                    Delivery by {getExpectedDeliveryDate(4)}
                  </p>
                  <p className="text-gray-500 mt-0.5">
                    Standard delivery charge: <span className="font-semibold text-gray-800">{currency}{delivery_fee}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <svg className="w-4 h-4 text-gray-900 mt-0.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="23 4 23 10 17 10" />
                  <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                </svg>
                <div>
                  <p className="font-semibold text-gray-900">7-Day Replacement</p>
                  <p className="text-gray-500">Easy replacement on damaged or wrong items</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <svg className="w-4 h-4 text-gray-900 mt-0.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                <div>
                  <p className="font-semibold text-gray-900">100% Original Product</p>
                  <p className="text-gray-500">Cash on Delivery &amp; secure Stripe checkout</p>
                </div>
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-700">
                Quantity
              </span>
              <div className="inline-flex items-center border border-gray-300 rounded-lg overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 flex items-center justify-center bg-gray-50 hover:bg-gray-200 font-bold text-gray-800 cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-10 text-center text-sm font-semibold text-gray-900">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  className="w-8 h-8 flex items-center justify-center bg-gray-50 hover:bg-gray-200 font-bold text-gray-800 cursor-pointer"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>

            {/* Primary Actions */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => addToCart(productData._id, size, quantity)}
                className="w-full py-3 px-5 rounded-lg bg-black hover:bg-gray-800 text-white text-xs sm:text-sm font-semibold uppercase tracking-wide transition-colors cursor-pointer"
              >
                Add to Cart
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full py-3 px-5 rounded-lg border-2 border-black bg-white hover:bg-gray-100 text-black text-xs sm:text-sm font-semibold uppercase tracking-wide transition-colors cursor-pointer"
              >
                Buy Now
              </button>
            </div>

            <p className="text-[11px] text-center text-gray-400">
              Select a size before adding to cart.
            </p>
          </div>
        </div>
      </div>

      {/* Description & Reviews Tabs */}
      <div id="product-tabs-section" className="mt-16">
        <div className="flex border-b border-gray-200">
          <button
            type="button"
            onClick={() => setActiveTab('description')}
            className={`px-6 py-3.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'description'
                ? 'border-black text-gray-900'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            Description &amp; Details
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`px-6 py-3.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'reviews'
                ? 'border-black text-gray-900'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            Customer Reviews ({reviews.length})
          </button>
        </div>

        {activeTab === 'description' ? (
          <div className="py-6 grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-7 space-y-3 text-sm text-gray-600 leading-relaxed">
              <h3 className="text-base font-bold text-gray-900">
                About this product
              </h3>
              <p>{productData.description}</p>
              <ul className="list-disc pl-5 space-y-1.5 pt-2">
                <li>100% original quality-checked merchandise.</li>
                <li>Easy 7-day replacement guarantee if size or item needs swapping.</li>
                <li>Standard delivery fee of {currency}{delivery_fee} with live order tracking.</li>
                <li>Cash on Delivery &amp; secure Stripe online card payments accepted.</li>
              </ul>
            </div>
            <div className="md:col-span-5">
              <h3 className="text-base font-bold text-gray-900 mb-3">
                Product Specifications
              </h3>
              <div className="border border-gray-200 rounded-xl overflow-hidden text-xs sm:text-sm">
                {[
                  ['Category', productData.category || 'Apparel'],
                  ['Subcategory', productData.subCategory || 'General'],
                  ['Available Sizes', (productData.sizes || []).join(', ') || 'Standard'],
                  ['Discount', `${pricing.discountPercent}% OFF (Save ${currency}${pricing.savings})`],
                  ['Delivery Charge', `${currency}${delivery_fee}`],
                  ['Return Policy', '7 Days Replacement'],
                ].map(([label, val], i) => (
                  <div
                    key={label}
                    className={`flex justify-between px-4 py-2.5 ${
                      i % 2 === 0 ? 'bg-gray-50' : 'bg-white'
                    }`}
                  >
                    <span className="font-medium text-gray-500">{label}</span>
                    <span className="font-semibold text-gray-900 text-right">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <ProductReviews
            productId={productData._id}
            reviews={reviews}
            onReviewAdded={handleReviewAdded}
          />
        )}
      </div>

      {/* Related Products */}
      <RelatedProducts
        category={productData.category}
        subCategory={productData.subCategory}
        currentProductId={productData._id}
      />
    </div>
  );
};

export default Product;
