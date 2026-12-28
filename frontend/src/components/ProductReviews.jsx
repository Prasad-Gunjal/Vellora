import React, { useContext, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { assets } from '../assets/frontend_assets/assets';
import { averageRating } from '../data/productReviews';
import { ShopContext } from '../context/ShopContext';

const Stars = ({ rating, size = 'w-4 h-4' }) => (
  <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((star) => (
      <img
        key={star}
        src={star <= rating ? assets.star_icon : assets.star_dull_icon}
        className={size}
        alt=""
      />
    ))}
  </div>
);

const ProductReviews = ({ productId, reviews, onReviewAdded }) => {
  const { backend_Url, token, navigate } = useContext(ShopContext);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [photos, setPhotos] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);

  const average = averageRating(reviews);

  const distribution = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach((r) => {
      const k = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5)));
      counts[k] += 1;
    });
    return [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: counts[star],
      pct: reviews.length ? Math.round((counts[star] / reviews.length) * 100) : 0,
    }));
  }, [reviews]);

  const allPhotos = useMemo(
    () =>
      reviews.flatMap((r) =>
        (r.images || []).map((url, idx) => ({
          url,
          reviewer: r.name,
          rating: r.rating,
          key: `${r.id || r._id}-${idx}`,
        }))
      ),
    [reviews]
  );

  const handlePhotoSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const remaining = Math.max(0, 4 - photos.length);
    if (remaining === 0) {
      toast.info('You can upload up to 4 photos per review.');
      return;
    }
    const chosen = files.slice(0, remaining);
    setPhotos((prev) => [...prev, ...chosen]);
    e.target.value = '';
  };

  const removePhoto = (index) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      toast.error('Please login to write a review');
      navigate('/login');
      return;
    }
    if (!comment.trim()) {
      toast.error('Please share your experience about the product');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('productId', productId);
      formData.append('rating', String(rating));
      formData.append('title', title.trim());
      formData.append('comment', comment.trim());
      photos.forEach((file) => formData.append('photos', file));

      const response = await axios.post(
        `${backend_Url}/api/review/add`,
        formData,
        {
          headers: {
            token,
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.data.success) {
        toast.success(response.data.message || 'Review submitted!');
        setTitle('');
        setComment('');
        setRating(5);
        setPhotos([]);
        setShowForm(false);
        if (onReviewAdded && response.data.review) {
          onReviewAdded(response.data.review);
        }
      } else {
        toast.error(response.data.message || 'Failed to submit review');
      }
    } catch (error) {
      console.error('Review submit error:', error);
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-6 space-y-8">
      {/* Amazon-style Overall Rating Breakdown + Write CTA */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-5 bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-4">
            <div>
              <p className="text-4xl font-bold text-gray-900 leading-none">
                {average.toFixed(1)}
              </p>
              <p className="text-xs text-gray-500 mt-1">out of 5</p>
            </div>
            <div>
              <Stars rating={Math.round(average)} size="w-5 h-5" />
              <p className="text-xs text-gray-600 mt-1">
                Based on {reviews.length} global {reviews.length === 1 ? 'rating' : 'ratings'}
              </p>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-gray-200">
            {distribution.map((row) => (
              <div key={row.star} className="flex items-center gap-2.5 text-xs">
                <span className="w-10 font-medium text-gray-700 shrink-0">
                  {row.star} star
                </span>
                <div className="flex-1 h-2.5 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-black rounded-full transition-all duration-500"
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
                <span className="w-9 text-right text-gray-500 shrink-0">
                  {row.pct}%
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-gray-200">
            <p className="text-sm font-semibold text-gray-900">
              Review this product
            </p>
            <p className="text-xs text-gray-500 mt-0.5 mb-3">
              Share your overall experience and photos with other shoppers.
            </p>
            <button
              type="button"
              onClick={() => {
                if (!token) {
                  toast.info('Please sign in to write a review');
                  navigate('/login');
                  return;
                }
                setShowForm((prev) => !prev);
              }}
              className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold uppercase tracking-wide transition-colors cursor-pointer ${
                showForm
                  ? 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-100'
                  : 'bg-black text-white hover:bg-gray-800'
              }`}
            >
              {showForm ? 'Cancel Review' : 'Write a Product Review'}
            </button>
          </div>
        </div>

        {/* Right Side: Write Form or Customer Photos Strip + Highlights */}
        <div className="md:col-span-7 space-y-6">
          {showForm && (
            <form
              onSubmit={handleSubmit}
              className="bg-white border border-gray-300 rounded-xl p-5 space-y-4 shadow-xs"
            >
              <div>
                <h4 className="text-base font-bold text-gray-900">
                  Share Your Experience
                </h4>
                <p className="text-xs text-gray-500">
                  Upload real photos of the product to help fellow buyers.
                </p>
              </div>

              {/* Star Rating Picker */}
              <div>
                <p className="text-xs font-semibold text-gray-700 mb-1.5">
                  Overall Rating <span className="text-red-500">*</span>
                </p>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      className="cursor-pointer transition-transform hover:scale-110"
                      aria-label={`Rate ${star} stars`}
                    >
                      <img
                        src={
                          star <= (hoverRating || rating)
                            ? assets.star_icon
                            : assets.star_dull_icon
                        }
                        className="w-7 h-7"
                        alt=""
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-semibold text-gray-600">
                    {['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][(hoverRating || rating) - 1]}
                  </span>
                </div>
              </div>

              {/* Headline */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Add a headline (overall experience)
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Great fabric quality and perfect fit!"
                  className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg focus:border-black focus:outline-none focus:ring-1 focus:ring-black"
                />
              </div>

              {/* Review Text */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Write your review <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="What did you like or dislike? How was the quality, size fit, and delivery experience?"
                  className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg focus:border-black focus:outline-none focus:ring-1 focus:ring-black resize-none"
                  required
                />
              </div>

              {/* Photo Upload */}
              <div>
                <p className="text-xs font-semibold text-gray-700 mb-2">
                  Add photos (up to 4)
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  {photos.map((file, idx) => (
                    <div
                      key={`${file.name}-${idx}`}
                      className="relative w-20 h-20 rounded-lg border border-gray-300 overflow-hidden bg-gray-50"
                    >
                      <img
                        src={URL.createObjectURL(file)}
                        alt="Review upload preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(idx)}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/75 text-white text-xs flex items-center justify-center hover:bg-red-600 cursor-pointer"
                        aria-label="Remove photo"
                      >
                        ×
                      </button>
                    </div>
                  ))}

                  {photos.length < 4 && (
                    <label className="w-20 h-20 rounded-lg border-2 border-dashed border-gray-300 hover:border-black bg-gray-50 flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors text-gray-500 hover:text-black">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <polyline points="21 15 16 10 5 21" />
                      </svg>
                      <span className="text-[10px] font-semibold">Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        hidden
                        onChange={handlePhotoSelect}
                      />
                    </label>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-lg bg-black text-white text-xs font-semibold uppercase tracking-wide hover:bg-gray-800 cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Posting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          )}

          {/* Customer Photos Strip */}
          {allPhotos.length > 0 && (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
              <p className="text-sm font-semibold text-gray-900 mb-3">
                Reviews with images ({allPhotos.length})
              </p>
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {allPhotos.map((photo) => (
                  <button
                    key={photo.key}
                    type="button"
                    onClick={() => setLightboxImg(photo)}
                    className="w-20 h-20 rounded-lg overflow-hidden border border-gray-200 hover:border-black shrink-0 cursor-pointer transition-colors"
                  >
                    <img
                      src={photo.url}
                      alt={`Photo by ${photo.reviewer}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Individual Reviews List */}
          <div className="space-y-4">
            {reviews.map((review) => (
              <article
                key={review.id || review._id}
                className="border border-gray-200 rounded-xl p-5 bg-white hover:border-gray-300 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gray-900 text-white flex items-center justify-center text-xs font-bold shrink-0">
                      {(review.name || 'C').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-gray-900">
                          {review.name}
                        </p>
                        {review.verifiedPurchase && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                            ✓ Verified Purchase
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-400">{review.date}</p>
                    </div>
                  </div>
                  <Stars rating={Math.round(review.rating)} />
                </div>

                {review.title && (
                  <h5 className="text-sm font-bold text-gray-900 mt-3">
                    {review.title}
                  </h5>
                )}
                <p className="text-sm text-gray-600 mt-1.5 leading-relaxed">
                  {review.comment}
                </p>

                {Array.isArray(review.images) && review.images.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 mt-3.5">
                    {review.images.map((imgUrl, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setLightboxImg({
                            url: imgUrl,
                            reviewer: review.name,
                            rating: review.rating,
                          })
                        }
                        className="w-20 h-20 rounded-lg border border-gray-200 overflow-hidden hover:border-black cursor-pointer transition-colors"
                      >
                        <img
                          src={imgUrl}
                          alt={`Customer review ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Photo Lightbox Modal */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3 border-b border-gray-200 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  Photo by {lightboxImg.reviewer}
                </p>
                <Stars rating={Math.round(lightboxImg.rating)} size="w-3.5 h-3.5" />
              </div>
              <button
                type="button"
                onClick={() => setLightboxImg(null)}
                className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-600 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="bg-gray-100 flex items-center justify-center max-h-[75vh] overflow-hidden">
              <img
                src={lightboxImg.url}
                alt="Review preview"
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductReviews;
