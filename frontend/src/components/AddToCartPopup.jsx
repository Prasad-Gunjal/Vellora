import React, { useContext, useEffect, useRef, useState } from 'react';
import { ShopContext } from '../context/ShopContext';

const AUTO_DISMISS_MS = 4500;

const AddToCartPopup = () => {
  const { cartNotification, dismissCartNotification, currency, navigate } = useContext(ShopContext);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(100);
  const startRef = useRef(Date.now());
  const remainingRef = useRef(AUTO_DISMISS_MS);

  useEffect(() => {
    if (!cartNotification) return;
    setPaused(false);
    setProgress(100);
    remainingRef.current = AUTO_DISMISS_MS;
    startRef.current = Date.now();
  }, [cartNotification?.id]);

  useEffect(() => {
    if (!cartNotification || paused) return;

    startRef.current = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startRef.current;
      const left = Math.max(0, remainingRef.current - elapsed);
      setProgress((left / AUTO_DISMISS_MS) * 100);
      if (left <= 0) {
        clearInterval(interval);
        dismissCartNotification();
      }
    }, 50);

    return () => {
      const elapsed = Date.now() - startRef.current;
      remainingRef.current = Math.max(0, remainingRef.current - elapsed);
      clearInterval(interval);
    };
  }, [cartNotification?.id, paused, dismissCartNotification]);

  if (!cartNotification) return null;

  const { product, size, cartCount } = cartNotification;
  const imageSrc = Array.isArray(product?.image) ? product.image[0] : product?.image;

  return (
    <div
      className="fixed top-5 right-4 left-4 sm:left-auto sm:right-6 z-50 sm:w-[390px] cart-popup-enter"
      role="status"
      aria-live="polite"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="bg-white border border-gray-200 rounded-xl shadow-[0_18px_45px_rgba(0,0,0,0.14)] overflow-hidden">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>
            <div>
              <p className="text-sm font-semibold text-gray-900 leading-tight">
                Added to Cart Successfully!
              </p>
              <p className="text-[11px] text-gray-500">
                {cartCount} {cartCount === 1 ? 'item' : 'items'} in your bag
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={dismissCartNotification}
            aria-label="Close notification"
            className="w-7 h-7 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-800 hover:bg-gray-200/70 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Product Details */}
        <div className="p-4 flex items-center gap-3.5">
          <div className="w-16 h-16 rounded-lg border border-gray-200 bg-gray-50 overflow-hidden shrink-0 flex items-center justify-center">
            {imageSrc ? (
              <img src={imageSrc} alt={product?.name || 'Product'} className="w-full h-full object-cover" />
            ) : (
              <span className="text-xs text-gray-400">Item</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-gray-900 truncate">
              {product?.name || 'Product'}
            </p>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="inline-flex items-center px-2 py-0.5 text-[11px] font-medium bg-gray-100 text-gray-700 border border-gray-200 rounded">
                Size: {size}
              </span>
              {product?.price != null && (
                <span className="text-sm font-semibold text-gray-900">
                  {currency}{product.price}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="px-4 pb-3.5 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              dismissCartNotification();
              navigate('/cart');
            }}
            className="flex-1 py-2.5 px-3 text-xs font-semibold uppercase tracking-wide border border-gray-900 text-gray-900 bg-white rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
          >
            View Cart ({cartCount})
          </button>
          <button
            type="button"
            onClick={() => {
              dismissCartNotification();
              navigate('/order');
            }}
            className="flex-1 py-2.5 px-3 text-xs font-semibold uppercase tracking-wide bg-black text-white rounded-lg hover:bg-gray-800 transition-colors cursor-pointer"
          >
            Checkout
          </button>
        </div>

        {/* Progress Bar */}
        <div className="h-1 w-full bg-gray-100">
          <div
            className="h-full bg-emerald-600 transition-[width] duration-75 linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default AddToCartPopup;
