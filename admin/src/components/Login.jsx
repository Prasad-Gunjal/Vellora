import React, { useState } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';
import { assets } from '../assets/admin_assets/assets';
import { backendUrl } from '../App';

const Login = ({ setToken }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    if (!backendUrl) {
      toast.error('VITE_BACKEND_URL is not configured. Set it in Netlify Environment Variables and redeploy.');
      return;
    }
    setLoading(true);
    try {
      const response = await axios.post(backendUrl + '/api/user/admin', {
        email,
        password,
      });
      if (response.data.success && response.data.token) {
        setToken(response.data.token);
      } else {
        toast.error(response.data.message || 'Login failed');
      }
    } catch (error) {
      console.log('Status:', error.response?.status);
      console.log('Backend Error:', error.response?.data);
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center w-full bg-gradient-to-br from-gray-50 via-white to-[#ffebf5]/60 p-4">
      <div className="w-full max-w-md bg-white border border-gray-200 shadow-[0_20px_50px_rgba(0,0,0,0.06)] rounded-2xl overflow-hidden admin-fade-in">
        <div className="px-8 pt-8 pb-6 text-center border-b border-gray-100">
          <img
            src={assets.logo}
            alt="Store Logo"
            className="h-10 mx-auto object-contain mb-4"
          />
          <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-[#ffebf5] text-[#8d4f6e] border border-[#C586A5]/40 mb-3">
            Admin Portal
          </span>
          <h1 className="text-2xl font-bold text-gray-900">Welcome back</h1>
          <p className="text-sm text-gray-500 mt-1">
            Sign in to manage products, inventory, and customer orders.
          </p>
        </div>

        <form onSubmit={onSubmitHandler} className="p-8 space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1.5">
              Email Address
            </label>
            <input
              className="w-full rounded-lg px-3.5 py-2.5 text-sm border border-gray-300 bg-white focus:border-[#C586A5] focus:outline-none focus:ring-1 focus:ring-[#C586A5] transition-colors"
              type="email"
              placeholder="admin@yourstore.com"
              onChange={(e) => setEmail(e.target.value)}
              value={email}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                className="w-full rounded-lg px-3.5 pr-11 py-2.5 text-sm border border-gray-300 bg-white focus:border-[#C586A5] focus:outline-none focus:ring-1 focus:ring-[#C586A5] transition-colors"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                onChange={(e) => setPassword(e.target.value)}
                value={password}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button
            className="w-full py-3 px-4 rounded-lg text-sm font-semibold text-white bg-black hover:bg-gray-800 transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
            type="submit"
            disabled={loading}
          >
            {loading && (
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            )}
            {loading ? 'Signing in...' : 'Sign In to Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
