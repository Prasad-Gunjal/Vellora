import React, { useContext, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ShopContext } from '../context/ShopContext';
import Title from '../components/Title';
import ProductItem from '../components/ProductItem';
import {
  getExpectedDeliveryDate,
  getProductPricing,
} from '../utils/productPricing';

const SAVED_KEY = 'forever_saved_for_later';

const readSaved = () => {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const Cart = () => {
  const {
    products,
    currency,
    cartItems,
    updateQuantity,
    addToCart,
    delivery_fee,
    navigate,
  } = useContext(ShopContext);

  const [savedItems, setSavedItems] = useState(readSaved);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(savedItems));
    } catch {
      // ignore storage quota errors
    }
  }, [savedItems]);

  const cartLines = useMemo(() => {
    if (!Array.isArray(products) || products.length === 0) return [];
    const lines = [];
    for (const itemId in cartItems) {
      const product = products.find((p) => p._id === itemId);
      if (!product) continue;
      const sizeMap = cartItems[itemId] || {};
      for (const size in sizeMap) {
        const qty = Number(sizeMap[size]) || 0;
        if (qty > 0) {
          const pricing = getProductPricing(product);
          lines.push({
            key: `${itemId}-${size}`,
            _id: itemId,
            size,
            quantity: qty,
            product,
            pricing,
          });
        }
      }
    }
    return lines;
  }, [cartItems, products]);

  const summary = useMemo(() => {
    let totalItems = 0;
    let totalMrp = 0;
    let subtotal = 0;
    cartLines.forEach(({ quantity, pricing }) => {
      totalItems += quantity;
      totalMrp += pricing.mrp * quantity;
      subtotal += pricing.price * quantity;
    });
    const discountSavings = Math.max(0, totalMrp - subtotal);
    const shipping = subtotal > 0 ? delivery_fee : 0;
    const grandTotal = subtotal + shipping;
    return { totalItems, totalMrp, subtotal, discountSavings, shipping, grandTotal };
  }, [cartLines, delivery_fee]);

  const suggestions = useMemo(() => {
    const inCartIds = new Set(cartLines.map((l) => l._id));
    return products.filter((p) => !inCartIds.has(p._id)).slice(0, 4);
  }, [products, cartLines]);

  const handleSaveForLater = (line) => {
    setSavedItems((prev) => {
      const exists = prev.some(
        (s) => s._id === line._id && s.size === line.size
      );
      if (exists) return prev;
      return [{ _id: line._id, size: line.size }, ...prev];
    });
    updateQuantity(line._id, line.size, 0);
    toast.info('Saved for later');
  };

  const handleMoveToCart = async (saved) => {
    const ok = await addToCart(saved._id, saved.size, 1);
    if (ok) {
      setSavedItems((prev) =>
        prev.filter((s) => !(s._id === saved._id && s.size === saved.size))
      );
    }
  };

  const handleRemoveSaved = (saved) => {
    setSavedItems((prev) =>
      prev.filter((s) => !(s._id === saved._id && s.size === saved.size))
    );
  };

  const handleClearCart = () => {
    cartLines.forEach((line) => updateQuantity(line._id, line.size, 0));
    toast.info('Cart cleared');
  };

  const savedWithProducts = useMemo(
    () =>
      savedItems
        .map((s) => {
          const product = products.find((p) => p._id === s._id);
          return product ? { ...s, product, pricing: getProductPricing(product) } : null;
        })
        .filter(Boolean),
    [savedItems, products]
  );

  return (
    <div className="border-t border-gray-200 pt-8 pb-20 min-h-[75vh]">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <div className="text-2xl sm:text-3xl">
            <Title text1={'SHOPPING'} text2={'CART'} />
          </div>
          <p className="text-sm text-gray-500 -mt-2">
            {summary.totalItems > 0
              ? `${summary.totalItems} ${summary.totalItems === 1 ? 'item' : 'items'} ready for checkout`
              : 'Review items in your bag before checking out.'}
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs sm:text-sm">
          <Link
            to="/collection"
            className="font-medium text-gray-700 hover:text-black underline"
          >
            ← Continue Shopping
          </Link>
          {cartLines.length > 0 && (
            <button
              type="button"
              onClick={handleClearCart}
              className="font-medium text-gray-500 hover:text-red-600 cursor-pointer"
            >
              Clear Cart
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      {cartLines.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 rounded-2xl py-16 px-6 text-center mb-12">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white border border-gray-200 flex items-center justify-center shadow-2xs">
            <svg
              className="w-8 h-8 text-gray-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900">Your cart is empty</h2>
          <p className="text-sm text-gray-500 mt-1.5 max-w-md mx-auto">
            Looks like you haven&apos;t added anything to your cart yet. Explore our latest collections and seasonal offers.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/collection')}
              className="px-8 py-3 rounded-lg bg-black text-white text-xs sm:text-sm font-semibold uppercase tracking-wide hover:bg-gray-800 transition-colors cursor-pointer"
            >
              Shop Latest Arrivals
            </button>
            <button
              type="button"
              onClick={() => navigate('/orders')}
              className="px-6 py-3 rounded-lg border border-gray-300 bg-white text-gray-800 text-xs sm:text-sm font-semibold hover:bg-gray-100 transition-colors cursor-pointer"
            >
              View My Orders
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left Column: Cart Items */}
          <div className="lg:col-span-8 bg-white border border-gray-200 rounded-2xl shadow-xs overflow-hidden">
            {/* Amazon-style Table Header */}
            <div className="px-5 sm:px-6 py-3.5 bg-gray-50 border-b border-gray-200 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-gray-500">
              <span>Cart Items ({summary.totalItems})</span>
              <span className="hidden sm:inline">Price</span>
            </div>

            <div className="divide-y divide-gray-200">
              {cartLines.map((line) => {
                const { product, pricing, size, quantity } = line;
                const imgSrc = Array.isArray(product.image)
                  ? product.image[0]
                  : product.image;
                const lineTotal = pricing.price * quantity;
                const lineMrp = pricing.mrp * quantity;
                const lineSavings = Math.max(0, lineMrp - lineTotal);

                return (
                  <div
                    key={line.key}
                    className="p-5 sm:p-6 flex flex-col sm:flex-row gap-4 sm:gap-5 hover:bg-gray-50/40 transition-colors"
                  >
                    {/* Thumbnail */}
                    <Link
                      to={`/product/${product._id}`}
                      className="w-24 h-28 sm:w-28 sm:h-32 rounded-xl border border-gray-200 bg-gray-50 overflow-hidden shrink-0 hover:border-gray-400 transition-colors"
                    >
                      <img
                        src={imgSrc}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    {/* Details */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              to={`/product/${product._id}`}
                              className="text-base font-semibold text-gray-900 hover:underline leading-snug line-clamp-2"
                            >
                              {product.name}
                            </Link>
                            <p className="text-xs text-emerald-700 font-semibold mt-1">
                              In Stock
                            </p>
                          </div>

                          {/* Desktop Line Total */}
                          <div className="hidden sm:block text-right shrink-0 pl-4">
                            <p className="text-lg font-bold text-gray-900">
                              {currency}
                              {lineTotal}
                            </p>
                            {pricing.mrp > pricing.price && (
                              <p className="text-xs text-gray-400 line-through">
                                {currency}
                                {lineMrp}
                              </p>
                            )}
                            {lineSavings > 0 && (
                              <p className="text-[11px] font-semibold text-emerald-700 mt-0.5">
                                Save {currency}
                                {lineSavings}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Metadata Pills */}
                        <div className="flex flex-wrap items-center gap-2 mt-2 text-xs">
                          <span className="px-2.5 py-0.5 rounded bg-gray-100 border border-gray-200 font-medium text-gray-800">
                            Size: {size}
                          </span>
                          {product.category && (
                            <span className="px-2.5 py-0.5 rounded bg-gray-50 border border-gray-200 text-gray-600">
                              {product.category}
                            </span>
                          )}
                          {pricing.discountPercent > 0 && (
                            <span className="px-2 py-0.5 rounded bg-black text-white text-[10px] font-bold uppercase tracking-wide">
                              -{pricing.discountPercent}% OFF
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-gray-500 mt-2">
                          Delivery by{' '}
                          <span className="font-semibold text-gray-800">
                            {getExpectedDeliveryDate(4)}
                          </span>{' '}
                          · 7-Day Replacement Eligible
                        </p>

                        {/* Mobile Line Total */}
                        <div className="flex sm:hidden items-baseline gap-2 mt-2">
                          <span className="text-lg font-bold text-gray-900">
                            {currency}
                            {lineTotal}
                          </span>
                          {pricing.mrp > pricing.price && (
                            <span className="text-xs text-gray-400 line-through">
                              {currency}
                              {lineMrp}
                            </span>
                          )}
                          {lineSavings > 0 && (
                            <span className="text-[11px] font-semibold text-emerald-700">
                              Save {currency}
                              {lineSavings}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Controls Row: Stepper | Delete | Save for Later */}
                      <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1">
                        <div className="inline-flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white shadow-2xs">
                          <button
                            type="button"
                            onClick={() =>
                              quantity <= 1
                                ? updateQuantity(line._id, size, 0)
                                : updateQuantity(line._id, size, quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="w-8 h-8 flex items-center justify-center bg-gray-50 hover:bg-gray-200 text-gray-800 font-bold cursor-pointer transition-colors"
                          >
                            {quantity <= 1 ? (
                              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                              </svg>
                            ) : (
                              '−'
                            )}
                          </button>
                          <span className="w-10 text-center text-sm font-semibold text-gray-900">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(line._id, size, Math.min(10, quantity + 1))
                            }
                            aria-label="Increase quantity"
                            className="w-8 h-8 flex items-center justify-center bg-gray-50 hover:bg-gray-200 text-gray-800 font-bold cursor-pointer transition-colors"
                          >
                            +
                          </button>
                        </div>

                        <span className="text-gray-300">|</span>

                        <button
                          type="button"
                          onClick={() => {
                            updateQuantity(line._id, size, 0);
                            toast.info('Item removed from cart');
                          }}
                          className="text-xs font-medium text-gray-600 hover:text-red-600 cursor-pointer"
                        >
                          Delete
                        </button>

                        <span className="text-gray-300">|</span>

                        <button
                          type="button"
                          onClick={() => handleSaveForLater(line)}
                          className="text-xs font-medium text-gray-600 hover:text-black cursor-pointer"
                        >
                          Save for later
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Subtotal Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 text-right">
              <p className="text-sm sm:text-base text-gray-700">
                Subtotal ({summary.totalItems}{' '}
                {summary.totalItems === 1 ? 'item' : 'items'}):{' '}
                <span className="font-bold text-gray-900 text-lg">
                  {currency}
                  {summary.subtotal}.00
                </span>
              </p>
            </div>
          </div>

          {/* Right Column: Sticky Order Summary */}
          <div className="lg:col-span-4 lg:sticky lg:top-6 space-y-4">
            <div className="bg-white border border-gray-200 rounded-2xl shadow-xs overflow-hidden">
              {/* Savings Banner */}
              {summary.discountSavings > 0 && (
                <div className="px-5 py-3 bg-emerald-50 border-b border-emerald-200 flex items-center gap-2 text-xs font-semibold text-emerald-800">
                  <svg className="w-4 h-4 text-emerald-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>
                    You save {currency}
                    {summary.discountSavings} on this order!
                  </span>
                </div>
              )}

              <div className="p-5 sm:p-6 space-y-4">
                <h2 className="text-base font-bold text-gray-900">
                  Order Summary
                </h2>

                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>
                      Total M.R.P. ({summary.totalItems}{' '}
                      {summary.totalItems === 1 ? 'item' : 'items'})
                    </span>
                    <span className="text-gray-800">
                      {currency}
                      {summary.totalMrp}.00
                    </span>
                  </div>

                  {summary.discountSavings > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Discount on M.R.P.</span>
                      <span className="font-semibold">
                        −{currency}
                        {summary.discountSavings}.00
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between text-gray-600">
                    <span>Delivery Charges</span>
                    <span className="text-gray-900 font-medium">
                      {currency}
                      {summary.shipping}.00
                    </span>
                  </div>

                  <div className="border-t border-gray-200 pt-3 flex justify-between items-baseline">
                    <span className="text-base font-bold text-gray-900">
                      Total Amount
                    </span>
                    <span className="text-xl font-bold text-gray-900">
                      {currency}
                      {summary.grandTotal}.00
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/order')}
                  className="w-full py-3.5 px-6 rounded-lg bg-black hover:bg-gray-800 text-white text-xs sm:text-sm font-semibold uppercase tracking-wide transition-colors cursor-pointer"
                >
                  Proceed to Checkout
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/collection')}
                  className="w-full py-2.5 px-4 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-xs font-semibold uppercase tracking-wide transition-colors cursor-pointer"
                >
                  Continue Shopping
                </button>

                <div className="pt-3 border-t border-gray-100 space-y-2 text-[11px] text-gray-500">
                  <p className="flex items-center gap-2">
                    <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                    Safe &amp; Secure Payments via Stripe / COD
                  </p>
                  <p className="flex items-center gap-2">
                    <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    100% Original · Easy 7-Day Replacement
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Saved For Later Section */}
      {savedWithProducts.length > 0 && (
        <section className="mt-12 bg-white border border-gray-200 rounded-2xl shadow-xs overflow-hidden">
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
            <h3 className="text-base font-bold text-gray-900">
              Saved for Later ({savedWithProducts.length})
            </h3>
          </div>
          <div className="p-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {savedWithProducts.map((saved) => (
              <div
                key={`${saved._id}-${saved.size}`}
                className="border border-gray-200 rounded-xl p-3 flex flex-col justify-between gap-3 bg-white"
              >
                <div>
                  <Link
                    to={`/product/${saved._id}`}
                    className="block aspect-[4/5] rounded-lg overflow-hidden bg-gray-50 mb-2.5"
                  >
                    <img
                      src={saved.product.image?.[0]}
                      alt={saved.product.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <p className="text-xs sm:text-sm font-semibold text-gray-900 line-clamp-1">
                    {saved.product.name}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">Size: {saved.size}</p>
                  <p className="text-sm font-bold text-gray-900 mt-1">
                    {currency}
                    {saved.pricing.price}
                  </p>
                </div>
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => handleMoveToCart(saved)}
                    className="w-full py-2 rounded-lg bg-black text-white text-xs font-semibold hover:bg-gray-800 cursor-pointer"
                  >
                    Move to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveSaved(saved)}
                    className="w-full py-1 text-[11px] font-medium text-gray-500 hover:text-red-600 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recommended Products Strip */}
      {suggestions.length > 0 && (
        <section className="mt-14 pt-10 border-t border-gray-200">
          <div className="flex items-end justify-between mb-6">
            <div className="text-xl sm:text-2xl">
              <Title text1={'YOU MIGHT'} text2={'ALSO LIKE'} />
            </div>
            <Link
              to="/collection"
              className="text-xs sm:text-sm font-semibold text-gray-800 underline hover:text-black"
            >
              View All
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {suggestions.map((item) => (
              <ProductItem
                key={item._id}
                id={item._id}
                image={item.image}
                name={item.name}
                price={item.price}
                sizes={item.sizes}
                bestseller={item.bestseller}
                discount={item.discount}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default Cart;
