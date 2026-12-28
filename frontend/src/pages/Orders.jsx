import React, { useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Title from '../components/Title';
import { ShopContext } from '../context/ShopContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const ORDER_STEPS = [
  { key: 'placed', label: 'Order Placed', desc: 'We have received your order' },
  { key: 'packing', label: 'Packing', desc: 'Seller is preparing your package' },
  { key: 'shipped', label: 'Shipped', desc: 'Handed over to courier partner' },
  { key: 'out_for_delivery', label: 'Out for Delivery', desc: 'On the way to your address' },
  { key: 'delivered', label: 'Delivered', desc: 'Package delivered successfully' },
];

const getStepIndex = (status = '') => {
  const s = status.toLowerCase().trim();
  if (s === 'delivered') return 4;
  if (s.includes('out for delivery')) return 3;
  if (s.includes('ship')) return 2; // matches both "Shiped" and "Shipped"
  if (s.includes('pack')) return 1;
  return 0;
};

const getStatusBadge = (status = '') => {
  const idx = getStepIndex(status);
  if (idx === 4) {
    return {
      label: 'Delivered',
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      dot: 'bg-emerald-500',
    };
  }
  if (idx === 3) {
    return {
      label: 'Out for Delivery',
      classes: 'bg-amber-50 text-amber-700 border-amber-200',
      dot: 'bg-amber-500',
    };
  }
  if (idx === 2) {
    return {
      label: 'Shipped',
      classes: 'bg-gray-100 text-gray-800 border-gray-300',
      dot: 'bg-gray-800',
    };
  }
  if (idx === 1) {
    return {
      label: 'Packing',
      classes: 'bg-amber-50 text-amber-700 border-amber-200',
      dot: 'bg-amber-500',
    };
  }
  return {
    label: 'Order Placed',
    classes: 'bg-gray-100 text-gray-800 border-gray-300',
    dot: 'bg-gray-700',
  };
};

const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  return new Date(dateValue).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const getEstimatedDelivery = (dateValue) => {
  const d = dateValue ? new Date(dateValue) : new Date();
  d.setDate(d.getDate() + 5);
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
};

const Orders = () => {
  const { backend_Url, currency, token, navigate, addToCart, delivery_fee } =
    useContext(ShopContext);
  const location = useLocation();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshingId, setRefreshingId] = useState(null);
  const [noUserData, setNoUserData] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showSuccessBanner, setShowSuccessBanner] = useState(
    Boolean(location.state?.justPlaced)
  );
  const justPlacedOrderId = location.state?.orderId || null;

  const fetchOrders = async (showToast = false, trackId = null) => {
    if (!token) {
      setLoading(false);
      return;
    }
    if (trackId) setRefreshingId(trackId);

    try {
      const userData = localStorage.getItem('user');
      const storedToken = localStorage.getItem('token');

      if (!userData) {
        setNoUserData(true);
        setLoading(false);
        return;
      }

      const user = JSON.parse(userData);
      if (!user || !user._id) {
        setNoUserData(true);
        setLoading(false);
        return;
      }

      const response = await axios.post(
        `${backend_Url}/api/order/userorders`,
        { userId: user._id },
        { headers: { token: storedToken } }
      );

      if (response.data.success) {
        const fetched = response.data.orders || [];
        setOrders(fetched);
        if (showToast) {
          toast.success('Order tracking status updated');
        }
      } else {
        console.error('Failed to fetch orders:', response.data.message);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
      if (showToast) toast.error('Could not refresh orders');
    } finally {
      setLoading(false);
      setRefreshingId(null);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [token]);

  useEffect(() => {
    if (justPlacedOrderId) {
      setExpandedOrderId(justPlacedOrderId);
    } else if (location.state?.justPlaced && orders.length > 0 && !expandedOrderId) {
      setExpandedOrderId(orders[0]._id);
    }
  }, [justPlacedOrderId, location.state?.justPlaced, orders]);

  const highlightedOrder = useMemo(() => {
    if (!showSuccessBanner) return null;
    if (justPlacedOrderId) {
      return orders.find((o) => o._id === justPlacedOrderId) || location.state?.order || null;
    }
    return orders[0] || location.state?.order || null;
  }, [showSuccessBanner, justPlacedOrderId, orders, location.state?.order]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const stepIdx = getStepIndex(order.status);
      if (statusFilter !== 'all') {
        if (statusFilter === 'active' && stepIdx === 4) return false;
        if (statusFilter === 'delivered' && stepIdx !== 4) return false;
        if (statusFilter === 'shipped' && stepIdx !== 2 && stepIdx !== 3) return false;
        if (statusFilter === 'placed' && stepIdx > 1) return false;
      }
      if (!q) return true;
      const matchesId = (order._id || '').toLowerCase().includes(q);
      const matchesItem = (order.items || []).some((item) =>
        (item.name || '').toLowerCase().includes(q)
      );
      return matchesId || matchesItem;
    });
  }, [orders, searchQuery, statusFilter]);

  const copyOrderId = (id) => {
    if (!id) return;
    navigator.clipboard?.writeText(id);
    toast.success('Order ID copied!');
  };

  if (loading) {
    return (
      <div className="border-t border-gray-200 pt-10 pb-16 min-h-[75vh]">
        <div className="text-2xl mb-6">
          <Title text1={'MY'} text2={'ORDERS'} />
        </div>
        <div className="space-y-5">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="border border-gray-200 rounded-xl overflow-hidden bg-white animate-pulse"
            >
              <div className="h-16 bg-gray-100" />
              <div className="p-6 space-y-4">
                <div className="h-4 bg-gray-100 rounded w-1/3" />
                <div className="h-12 bg-gray-100 rounded w-full" />
                <div className="flex gap-4">
                  <div className="w-20 h-20 bg-gray-100 rounded-lg" />
                  <div className="flex-1 space-y-2 py-2">
                    <div className="h-4 bg-gray-100 rounded w-1/2" />
                    <div className="h-3 bg-gray-100 rounded w-1/4" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (noUserData || !token) {
    return (
      <div className="border-t border-gray-200 pt-10 pb-20 min-h-[70vh]">
        <div className="text-2xl mb-8">
          <Title text1={'MY'} text2={'ORDERS'} />
        </div>
        <div className="max-w-md mx-auto text-center bg-gray-50 border border-gray-200 rounded-2xl p-10">
          <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-white border border-gray-200 flex items-center justify-center">
            <svg className="w-7 h-7 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            Sign in to view your orders
          </h3>
          <p className="text-sm text-gray-500 mb-6">
            Track deliveries, view order invoices, and reorder your favorites easily.
          </p>
          <button
            onClick={() => {
              if (noUserData) localStorage.clear();
              navigate('/login');
            }}
            className="bg-black text-white px-8 py-3 rounded-lg text-sm font-semibold hover:bg-gray-800 transition-colors cursor-pointer"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  const filterTabs = [
    { key: 'all', label: 'All Orders', count: orders.length },
    {
      key: 'placed',
      label: 'Preparing',
      count: orders.filter((o) => getStepIndex(o.status) <= 1).length,
    },
    {
      key: 'shipped',
      label: 'In Transit',
      count: orders.filter((o) => {
        const s = getStepIndex(o.status);
        return s === 2 || s === 3;
      }).length,
    },
    {
      key: 'delivered',
      label: 'Delivered',
      count: orders.filter((o) => getStepIndex(o.status) === 4).length,
    },
  ];

  return (
    <div className="border-t border-gray-200 pt-8 pb-20 min-h-[80vh]">
      {/* Order Confirmation Banner (Shown right after placing an order like Amazon/Flipkart) */}
      {showSuccessBanner && (
        <div className="mb-8 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-gray-50 p-6 sm:p-8 shadow-sm order-fade-up no-print">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm check-pop">
                <svg
                  className="w-7 h-7"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-1">
                  Order Confirmed
                </p>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 leading-snug">
                  Thank you! Your order has been placed.
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  {highlightedOrder?.address?.firstName
                    ? `Confirmation sent to ${highlightedOrder.address.email || 'your account'}. `
                    : ''}
                  Estimated delivery by{' '}
                  <span className="font-semibold text-gray-900">
                    {getEstimatedDelivery(highlightedOrder?.date)}
                  </span>
                  .
                </p>

                {highlightedOrder && (
                  <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => copyOrderId(highlightedOrder._id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-700 hover:border-gray-400 transition-colors cursor-pointer"
                    >
                      <span className="text-gray-400">Order ID:</span>
                      <span className="font-mono font-semibold text-gray-900">
                        #{highlightedOrder._id?.slice(-8).toUpperCase()}
                      </span>
                    </button>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-700">
                      <span className="text-gray-400">Total:</span>
                      <span className="font-semibold text-gray-900">
                        {currency}
                        {highlightedOrder.amount}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-700">
                      <span className="text-gray-400">Payment:</span>
                      <span className="font-semibold text-gray-900">
                        {highlightedOrder.paymentMethod === 'STRIPE'
                          ? 'Paid Online'
                          : 'Cash on Delivery'}
                      </span>
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0 lg:pl-4">
              {highlightedOrder && (
                <button
                  type="button"
                  onClick={() => setSelectedInvoice(highlightedOrder)}
                  className="px-5 py-2.5 rounded-lg border border-gray-900 text-gray-900 bg-white text-xs font-semibold uppercase tracking-wide hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  View Receipt
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/collection')}
                className="px-5 py-2.5 rounded-lg bg-black text-white text-xs font-semibold uppercase tracking-wide hover:bg-gray-800 transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
              <button
                type="button"
                onClick={() => setShowSuccessBanner(false)}
                aria-label="Dismiss confirmation"
                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-200/60 transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Page Heading & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <div className="text-2xl">
            <Title text1={'MY'} text2={'ORDERS'} />
          </div>
          <p className="text-sm text-gray-500 -mt-2">
            Track packages, view order receipts, and buy your favorite items again.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <svg
            className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by product name or order ID..."
            className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 rounded-lg bg-white focus:border-black focus:outline-none focus:ring-1 focus:ring-black transition-colors"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 border-b border-gray-200">
        {filterTabs.map((tab) => {
          const active = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                active
                  ? 'bg-black text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] leading-none ${
                  active ? 'bg-white/20 text-white' : 'bg-white text-gray-600'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 rounded-2xl py-16 px-6 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white border border-gray-200 flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            {orders.length === 0 ? 'No orders placed yet' : 'No matching orders found'}
          </h3>
          <p className="text-sm text-gray-500 max-w-sm mx-auto mb-6">
            {orders.length === 0
              ? 'Looks like you haven’t placed an order yet. Discover our latest arrivals and start shopping.'
              : 'Try adjusting your search or selecting a different status filter.'}
          </p>
          {orders.length === 0 ? (
            <button
              type="button"
              onClick={() => navigate('/collection')}
              className="px-7 py-3 rounded-lg bg-black text-white text-xs font-semibold uppercase tracking-wide hover:bg-gray-800 transition-colors cursor-pointer"
            >
              Explore Collection
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
              }}
              className="px-6 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-700 text-xs font-semibold hover:bg-gray-100 transition-colors cursor-pointer"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {filteredOrders.map((order) => {
            const stepIndex = getStepIndex(order.status);
            const badge = getStatusBadge(order.status);
            const isDelivered = stepIndex === 4;
            const isExpanded = expandedOrderId === order._id;
            const isHighlighted =
              showSuccessBanner && highlightedOrder?._id === order._id;
            const itemsTotal = (order.items || []).reduce(
              (sum, it) => sum + (Number(it.price) || 0) * (Number(it.quantity) || 1),
              0
            );
            const shippingCost = Math.max(0, (Number(order.amount) || 0) - itemsTotal);

            return (
              <div
                key={order._id}
                className={`bg-white rounded-xl overflow-hidden border transition-shadow order-fade-up ${
                  isHighlighted
                    ? 'border-emerald-300 shadow-md ring-1 ring-emerald-200'
                    : 'border-gray-200 shadow-xs hover:shadow-md'
                }`}
              >
                {/* Amazon/Flipkart-style Meta Header Bar */}
                <div className="bg-gray-50 border-b border-gray-200 px-5 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-3 text-xs">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-gray-500 font-medium">
                        Order Placed
                      </p>
                      <p className="text-sm font-semibold text-gray-900 mt-0.5">
                        {formatDate(order.date)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-gray-500 font-medium">
                        Total Amount
                      </p>
                      <p className="text-sm font-bold text-gray-900 mt-0.5">
                        {currency}
                        {order.amount}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-gray-500 font-medium">
                        Ship To
                      </p>
                      <p
                        className="text-sm font-medium text-gray-900 mt-0.5 truncate max-w-[150px]"
                        title={`${order.address?.street || ''}, ${order.address?.city || ''}`}
                      >
                        {`${order.address?.firstName || ''} ${order.address?.lastName || ''}`.trim() ||
                          'Customer'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-gray-500 font-medium">
                        Payment
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 font-medium text-gray-800">
                        <span
                          className={`inline-block w-2 h-2 rounded-full ${
                            order.payment ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                        />
                        {order.payment
                          ? 'Paid'
                          : order.paymentMethod === 'STRIPE'
                          ? 'Pending'
                          : 'Cash on Delivery'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 border-t lg:border-t-0 border-gray-200 pt-3 lg:pt-0">
                    <div className="text-left lg:text-right">
                      <p className="text-[11px] uppercase tracking-wider text-gray-500 font-medium">
                        Order ID
                      </p>
                      <button
                        type="button"
                        onClick={() => copyOrderId(order._id)}
                        title="Click to copy full Order ID"
                        className="text-xs font-mono font-semibold text-gray-800 hover:text-black inline-flex items-center gap-1 cursor-pointer mt-0.5"
                      >
                        #{order._id?.slice(-10).toUpperCase()}
                        <svg className="w-3.5 h-3.5 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                        </svg>
                      </button>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${badge.classes}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                      {badge.label}
                    </span>
                  </div>
                </div>

                {/* Delivery Status Progress Stepper */}
                <div className="px-5 sm:px-6 pt-5 pb-4 bg-white border-b border-gray-100">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        {isDelivered
                          ? 'Delivered successfully'
                          : `Arriving by ${getEstimatedDelivery(order.date)}`}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {ORDER_STEPS[stepIndex]?.desc}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fetchOrders(true, order._id)}
                        disabled={refreshingId === order._id}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-800 hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <svg
                          className={`w-3.5 h-3.5 ${
                            refreshingId === order._id ? 'animate-spin' : ''
                          }`}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="23 4 23 10 17 10" />
                          <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                        </svg>
                        {refreshingId === order._id ? 'Updating...' : 'Track Order'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedInvoice(order)}
                        className="px-3.5 py-2 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-800 hover:bg-gray-50 transition-colors cursor-pointer"
                      >
                        Invoice
                      </button>
                    </div>
                  </div>

                  {/* Horizontal 5-Step Tracker */}
                  <div className="relative flex items-start justify-between pt-1 pb-2 overflow-x-auto">
                    {/* Connecting line behind dots */}
                    <div className="absolute top-[13px] left-[10%] right-[10%] h-[3px] bg-gray-200 rounded-full">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isDelivered ? 'bg-emerald-600' : 'bg-black'
                        }`}
                        style={{
                          width: `${(stepIndex / (ORDER_STEPS.length - 1)) * 100}%`,
                        }}
                      />
                    </div>

                    {ORDER_STEPS.map((step, idx) => {
                      const completed = idx <= stepIndex;
                      const current = idx === stepIndex;
                      return (
                        <div
                          key={step.key}
                          className="relative z-10 flex flex-col items-center text-center min-w-[70px] flex-1"
                        >
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all ${
                              completed
                                ? isDelivered
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : 'bg-black border-black text-white'
                                : 'bg-white border-gray-300 text-gray-300'
                            } ${current && !isDelivered ? 'ring-4 ring-gray-200' : ''}`}
                          >
                            {completed ? (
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
                            ) : (
                              <span className="w-1.5 h-1.5 rounded-full bg-gray-300" />
                            )}
                          </div>
                          <p
                            className={`text-[11px] mt-2 leading-tight px-1 ${
                              current
                                ? 'font-bold text-gray-900'
                                : completed
                                ? 'font-medium text-gray-700'
                                : 'text-gray-400'
                            }`}
                          >
                            {step.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Items List */}
                <div className="divide-y divide-gray-100 px-5 sm:px-6">
                  {(order.items || []).map((item, idx) => {
                    const thumb = Array.isArray(item.image)
                      ? item.image[0]
                      : item.image;
                    return (
                      <div
                        key={`${order._id}-${idx}`}
                        className="py-4 flex flex-col sm:flex-row sm:items-center gap-4"
                      >
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                          <div
                            onClick={() => item._id && navigate(`/product/${item._id}`)}
                            className="w-20 h-20 rounded-lg border border-gray-200 bg-gray-50 overflow-hidden shrink-0 cursor-pointer hover:border-gray-400 transition-colors"
                          >
                            {thumb ? (
                              <img
                                className="w-full h-full object-cover"
                                src={thumb}
                                alt={item.name}
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                                No image
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p
                              onClick={() => item._id && navigate(`/product/${item._id}`)}
                              className="text-sm sm:text-base font-semibold text-gray-900 hover:underline cursor-pointer truncate"
                            >
                              {item.name}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-gray-600">
                              <span className="px-2 py-0.5 bg-gray-100 border border-gray-200 rounded font-medium">
                                Size: {item.size}
                              </span>
                              <span className="px-2 py-0.5 bg-gray-100 border border-gray-200 rounded font-medium">
                                Qty: {item.quantity}
                              </span>
                              <span className="text-gray-500">
                                {currency}
                                {item.price} each
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pl-24 sm:pl-0">
                          <p className="text-base font-bold text-gray-900">
                            {currency}
                            {item.price * item.quantity}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              if (item._id && item.size) {
                                addToCart(item._id, item.size);
                              } else {
                                navigate('/collection');
                              }
                            }}
                            className="px-3.5 py-1.5 rounded-lg bg-black text-white text-xs font-medium hover:bg-gray-800 transition-colors cursor-pointer"
                          >
                            Buy it again
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Expandable Details Footer */}
                <div className="bg-gray-50/70 border-t border-gray-200 px-5 sm:px-6 py-3 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedOrderId(isExpanded ? null : order._id)
                    }
                    className="text-xs font-semibold text-gray-700 hover:text-black inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {isExpanded ? 'Hide Order Details' : 'View Shipping & Payment Details'}
                    <svg
                      className={`w-3.5 h-3.5 transition-transform ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                  <p className="text-xs text-gray-500">
                    {order.items?.length || 0}{' '}
                    {(order.items?.length || 0) === 1 ? 'product' : 'products'} ·{' '}
                    {order.paymentMethod}
                  </p>
                </div>

                {isExpanded && (
                  <div className="border-t border-gray-200 bg-white px-5 sm:px-6 py-5 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
                        Shipping Address
                      </h4>
                      <p className="font-semibold text-gray-900">
                        {order.address?.firstName} {order.address?.lastName}
                      </p>
                      <p className="text-gray-600 mt-1 leading-relaxed">
                        {order.address?.street}
                        <br />
                        {order.address?.city}, {order.address?.state}{' '}
                        {order.address?.zipcode}
                        <br />
                        {order.address?.country}
                      </p>
                      {order.address?.phone && (
                        <p className="text-gray-700 mt-2 text-xs font-medium">
                          Phone: {order.address.phone}
                        </p>
                      )}
                      {order.address?.email && (
                        <p className="text-gray-600 text-xs">
                          Email: {order.address.email}
                        </p>
                      )}
                    </div>

                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
                        Payment Breakdown
                      </h4>
                      <div className="space-y-2 text-xs sm:text-sm">
                        <div className="flex justify-between text-gray-600">
                          <span>Items Subtotal</span>
                          <span className="font-medium text-gray-900">
                            {currency}
                            {itemsTotal}.00
                          </span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                          <span>Shipping & Handling</span>
                          <span className="font-medium text-gray-900">
                            {currency}
                            {shippingCost || delivery_fee}.00
                          </span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                          <span>Payment Method</span>
                          <span className="font-medium text-gray-900">
                            {order.paymentMethod}
                          </span>
                        </div>
                        <div className="border-t border-gray-200 pt-2 mt-2 flex justify-between text-sm font-bold text-gray-900">
                          <span>Grand Total</span>
                          <span>
                            {currency}
                            {order.amount}.00
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Invoice / Receipt Modal */}
      {selectedInvoice && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setSelectedInvoice(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-gray-200 overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between no-print">
              <div>
                <h3 className="text-base font-bold text-gray-900">Order Receipt</h3>
                <p className="text-xs text-gray-500 font-mono">
                  #{selectedInvoice._id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInvoice(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-200 cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-sm">
              <div className="flex items-start justify-between border-b border-gray-200 pb-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-gray-400">
                    Billed & Shipped To
                  </p>
                  <p className="font-semibold text-gray-900 mt-1">
                    {selectedInvoice.address?.firstName}{' '}
                    {selectedInvoice.address?.lastName}
                  </p>
                  <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">
                    {selectedInvoice.address?.street}, {selectedInvoice.address?.city},{' '}
                    {selectedInvoice.address?.state} - {selectedInvoice.address?.zipcode}
                    <br />
                    {selectedInvoice.address?.country}
                    {selectedInvoice.address?.phone
                      ? ` · ${selectedInvoice.address.phone}`
                      : ''}
                  </p>
                </div>
                <div className="text-right text-xs">
                  <p className="text-gray-400 uppercase tracking-wider">Date</p>
                  <p className="font-semibold text-gray-900 mt-1">
                    {formatDate(selectedInvoice.date)}
                  </p>
                  <p className="text-gray-500 mt-1">
                    {selectedInvoice.payment ? 'Paid' : 'Pay on Delivery'}
                  </p>
                </div>
              </div>

              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500 text-left">
                    <th className="py-2 font-semibold">Item</th>
                    <th className="py-2 font-semibold text-center">Size</th>
                    <th className="py-2 font-semibold text-center">Qty</th>
                    <th className="py-2 font-semibold text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(selectedInvoice.items || []).map((item, i) => (
                    <tr key={i}>
                      <td className="py-2.5 text-gray-900 font-medium pr-2">
                        {item.name}
                      </td>
                      <td className="py-2.5 text-center text-gray-600">
                        {item.size}
                      </td>
                      <td className="py-2.5 text-center text-gray-600">
                        {item.quantity}
                      </td>
                      <td className="py-2.5 text-right font-semibold text-gray-900">
                        {currency}
                        {item.price * item.quantity}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="border-t border-gray-200 pt-4 space-y-1.5 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Payment Method</span>
                  <span className="font-medium text-gray-900">
                    {selectedInvoice.paymentMethod}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Order Status</span>
                  <span className="font-medium text-gray-900">
                    {getStatusBadge(selectedInvoice.status).label}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-gray-900 pt-2 border-t border-gray-200">
                  <span>Total Paid / Payable</span>
                  <span>
                    {currency}
                    {selectedInvoice.amount}.00
                  </span>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-end gap-3 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-800 hover:bg-gray-100 cursor-pointer"
              >
                Print Invoice
              </button>
              <button
                type="button"
                onClick={() => setSelectedInvoice(null)}
                className="px-5 py-2 rounded-lg bg-black text-white text-xs font-semibold hover:bg-gray-800 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
