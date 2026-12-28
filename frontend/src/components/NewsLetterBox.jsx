import React, { useState } from 'react';
import { toast } from 'react-toastify';

const NewsLetterBox = () => {
  const [email, setEmail] = useState('');

  const submitHandler = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success('Subscribed! Use code WELCOME20 on your next order.');
    setEmail('');
  };

  return (
    <section className="my-16 rounded-2xl border border-gray-200 bg-gray-50 px-6 py-12 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-2">
        Exclusive Member Perks
      </p>
      <p className="text-2xl sm:text-3xl font-semibold text-gray-900">
        Subscribe now &amp; get 20% off
      </p>
      <p className="text-sm text-gray-500 mt-2 max-w-md mx-auto">
        Be the first to know about new arrivals, seasonal offers, and flash discounts.
      </p>
      <form
        onSubmit={submitHandler}
        className="w-full max-w-lg flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mx-auto mt-6 bg-white border border-gray-300 rounded-xl p-1.5 focus-within:border-black transition-colors"
      >
        <input
          className="flex-1 px-4 py-2.5 text-sm outline-none bg-transparent text-gray-900 placeholder:text-gray-400"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          required
        />
        <button
          type="submit"
          className="bg-black hover:bg-gray-800 text-white text-xs font-semibold uppercase tracking-wider px-7 py-3 rounded-lg transition-colors cursor-pointer"
        >
          Subscribe
        </button>
      </form>
    </section>
  );
};

export default NewsLetterBox;
