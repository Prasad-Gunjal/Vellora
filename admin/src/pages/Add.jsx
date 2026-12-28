import React, { useState } from 'react';
import { assets } from '../assets/admin_assets/assets';
import axios from 'axios';
import { backendUrl, currency } from '../App';
import { toast } from 'react-toastify';

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

const Add = ({ token }) => {
  const [images, setImages] = useState([null, null, null, null]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [discount, setDiscount] = useState('');
  const [category, setCategory] = useState('');
  const [subCategory, setSubCategory] = useState('');
  const [bestseller, setBestseller] = useState(false);
  const [sizes, setSizes] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const setImageAt = (index, file) => {
    setImages((prev) => prev.map((img, i) => (i === index ? file : img)));
  };

  const toggleSize = (size) => {
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !description || !price || !category || !subCategory) {
      return setError('Please fill in all required product details.');
    }
    if (!images[0]) {
      return setError('Please upload at least the primary product image (Slot 1).');
    }
    if (sizes.length === 0) {
      return setError('Please select at least one available size.');
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('description', description);
      formData.append('price', price);
      formData.append('discount', discount || '0');
      formData.append('category', category);
      formData.append('subCategory', subCategory);
      formData.append('bestseller', bestseller);
      formData.append('sizes', JSON.stringify(sizes));

      images.forEach((img, i) => {
        if (img) formData.append(`image${i + 1}`, img);
      });

      const response = await axios.post(backendUrl + '/api/product/add', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          token,
        },
      });

      if (response.data.success) {
        toast.success(response.data.message || 'Product added successfully!');
        setName('');
        setDescription('');
        setCategory('');
        setSubCategory('');
        setPrice('');
        setDiscount('');
        setBestseller(false);
        setSizes([]);
        setImages([null, null, null, null]);
      } else {
        toast.error(response.data.message || 'Failed to add product');
      }
    } catch (err) {
      console.log('Error:', err);
      toast.error(err.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass =
    'w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg bg-white text-gray-800 placeholder:text-gray-400 focus:border-[#C586A5] focus:outline-none focus:ring-1 focus:ring-[#C586A5] transition-colors';

  const previewImg = images.find(Boolean);

  return (
    <form onSubmit={onSubmitHandler} className="space-y-6 admin-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add New Product</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Upload product photos, set pricing, and publish directly to your storefront.
          </p>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="self-start sm:self-auto px-6 py-2.5 rounded-lg bg-black text-white text-sm font-semibold hover:bg-gray-800 transition-colors cursor-pointer disabled:opacity-60 flex items-center gap-2"
        >
          {submitting && (
            <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
          )}
          {submitting ? 'Publishing...' : 'Publish Product'}
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 text-sm text-red-700 font-medium bg-red-50 border border-red-200 px-4 py-3 rounded-xl">
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Main Form */}
        <div className="xl:col-span-8 space-y-6">
          {/* General Info Card */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-2xs overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
              <h2 className="text-base font-semibold text-gray-900">
                Product Information
              </h2>
              <p className="text-xs text-gray-500">
                Basic title, description, and pricing shown to customers.
              </p>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Product Name <span className="text-red-500">*</span>
                </label>
                <input
                  onChange={(e) => setName(e.target.value)}
                  value={name}
                  className={fieldClass}
                  type="text"
                  placeholder="e.g., Classic Cotton Oversized Shirt"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Product Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  onChange={(e) => setDescription(e.target.value)}
                  value={description}
                  rows={4}
                  className={`${fieldClass} resize-none`}
                  placeholder="Highlight fabric quality, fit, styling tips, and care instructions..."
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    onChange={(e) => setCategory(e.target.value)}
                    value={category}
                    className={`${fieldClass} cursor-pointer`}
                    required
                  >
                    <option value="">Select Category</option>
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                    <option value="Kids">Kids</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    Sub Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    onChange={(e) => setSubCategory(e.target.value)}
                    value={subCategory}
                    className={`${fieldClass} cursor-pointer`}
                    required
                  >
                    <option value="">Select Subcategory</option>
                    <option value="Topwear">Topwear</option>
                    <option value="Bottomwear">Bottomwear</option>
                    <option value="Winterwear">Winterwear</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    Price ({currency}) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-400">
                      {currency}
                    </span>
                    <input
                      onChange={(e) => setPrice(e.target.value)}
                      value={price}
                      className={`${fieldClass} pl-8`}
                      type="number"
                      min="1"
                      placeholder="999"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    Discount (%)
                  </label>
                  <input
                    onChange={(e) => setDiscount(e.target.value)}
                    value={discount}
                    className={fieldClass}
                    type="number"
                    min="0"
                    max="90"
                    placeholder="20"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Sizes & Visibility Card */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-2xs overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
              <h2 className="text-base font-semibold text-gray-900">
                Sizes & Merchandising
              </h2>
              <p className="text-xs text-gray-500">
                Choose available sizes and optionally feature this item in bestsellers.
              </p>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <p className="text-xs font-semibold text-gray-700 mb-2.5">
                  Available Sizes <span className="text-red-500">*</span>
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {SIZES.map((size) => {
                    const selected = sizes.includes(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => toggleSize(size)}
                        className={`min-w-[52px] px-4 py-2 rounded-lg text-sm font-semibold border transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#ffebf5] border-[#C586A5] text-gray-900 shadow-2xs'
                            : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label
                htmlFor="bestseller"
                className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-colors ${
                  bestseller
                    ? 'bg-[#ffebf5]/60 border-[#C586A5]'
                    : 'bg-gray-50 border-gray-200 hover:bg-gray-100/70'
                }`}
              >
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    Mark as Bestseller
                  </p>
                  <p className="text-xs text-gray-500">
                    Feature this product in the Bestseller section on the homepage.
                  </p>
                </div>
                <input
                  type="checkbox"
                  id="bestseller"
                  checked={bestseller}
                  onChange={(e) => setBestseller(e.target.checked)}
                  className="w-4 h-4 accent-[#C586A5] cursor-pointer"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Right Side: Images + Live Preview */}
        <div className="xl:col-span-4 space-y-6">
          {/* Images Card */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-2xs overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
              <h2 className="text-base font-semibold text-gray-900">
                Product Images
              </h2>
              <p className="text-xs text-gray-500">
                Upload up to 4 clear photos. First image is the cover.
              </p>
            </div>
            <div className="p-5 grid grid-cols-2 gap-3">
              {images.map((img, i) => (
                <div key={i} className="relative group">
                  <label
                    htmlFor={`image${i + 1}`}
                    className={`relative flex flex-col items-center justify-center aspect-square rounded-xl border-2 border-dashed cursor-pointer overflow-hidden transition-colors ${
                      img
                        ? 'border-[#C586A5] bg-white'
                        : 'border-gray-300 bg-gray-50 hover:border-[#C586A5] hover:bg-[#ffebf5]/30'
                    }`}
                  >
                    {img ? (
                      <img
                        className="w-full h-full object-cover"
                        src={URL.createObjectURL(img)}
                        alt={`upload ${i + 1}`}
                      />
                    ) : (
                      <div className="text-center p-2">
                        <img
                          className="w-10 h-10 mx-auto opacity-70 mb-1"
                          src={assets.upload_area}
                          alt="upload placeholder"
                        />
                        <p className="text-[11px] font-medium text-gray-500">
                          {i === 0 ? 'Cover Photo *' : `Photo ${i + 1}`}
                        </p>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      id={`image${i + 1}`}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) setImageAt(i, file);
                      }}
                    />
                  </label>
                  {img && (
                    <button
                      type="button"
                      onClick={() => setImageAt(i, null)}
                      title="Remove image"
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/75 text-white flex items-center justify-center text-xs hover:bg-red-600 cursor-pointer transition-colors"
                    >
                      ×
                    </button>
                  )}
                  {i === 0 && (
                    <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded bg-black/70 text-white text-[9px] font-semibold uppercase tracking-wide">
                      Primary
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Live Storefront Preview */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-2xs overflow-hidden">
            <div className="px-5 py-3 bg-gray-50 border-b border-gray-200">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Storefront Preview
              </p>
            </div>
            <div className="p-4">
              <div className="aspect-[4/3] rounded-lg bg-gray-100 border border-gray-200 overflow-hidden mb-3 flex items-center justify-center">
                {previewImg ? (
                  <img
                    src={URL.createObjectURL(previewImg)}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xs text-gray-400">Image preview</span>
                )}
              </div>
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {name || 'Product Name'}
                </p>
                {bestseller && (
                  <span className="shrink-0 px-1.5 py-0.5 text-[10px] font-bold bg-[#ffebf5] text-[#8d4f6e] rounded">
                    HOT
                  </span>
                )}
              </div>
              <p className="text-base font-bold text-gray-900 mt-1">
                {currency}
                {price || '0'}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {category || 'Category'} · {subCategory || 'Subcategory'}
              </p>
              {sizes.length > 0 && (
                <p className="text-[11px] text-gray-400 mt-1">
                  Sizes: {sizes.join(', ')}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

export default Add;
