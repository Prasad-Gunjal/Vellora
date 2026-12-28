import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { backendUrl, currency } from '../App';
import { assets } from '../assets/admin_assets/assets';

const STATUS_OPTIONS = [
  { value: 'Order Placed', label: 'Order Placed' },
  { value: 'Packing', label: 'Packing' },
  { value: 'Shiped', label: 'Shipped' },
  { value: 'out for delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
];

const getStatusStyle = (status = '') => {
  const s = status.toLowerCase().trim();
  if (s === 'delivered') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (s.includes('out for delivery')) {
    return 'bg-orange-50 text-orange-700 border-orange-200';
  }
  if (s.includes('ship')) {
    return 'bg-[#ffebf5] text-[#8d4f6e] border-[#C586A5]/40';
  }
  if (s.includes('pack')) {
    return 'bg-amber-50 text-amber-700 border-amber-200';
  }
  return 'bg-gray-100 text-gray-800 border-gray-300';
};

const Orders = ({ token }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchAllOrders = async (showRefreshToast = false) => {
    if (!token) return;
    try {
      const response = await axios.get(backendUrl + '/api/order/list', {
        headers: { token },
      });
      if (response.data.success) {
        setOrders([...(response.data.data || [])].reverse());
        if (showRefreshToast) toast.success('Orders refreshed');
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const statusHandler = async (event, orderId) => {
    const newStatus = event.target.value;
    setUpdatingId(orderId);
    try {
      const response = await axios.post(
        backendUrl + '/api/order/status',
        { orderId, status: newStatus },
        { headers: { token } }
      );
      if (response.data.success) {
        toast.success('Order status updated');
        await fetchAllOrders();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    } finally {
      setUpdatingId(null);
    }
  };

  useEffect(() => {
    fetchAllOrders();
  }, [token]);

  const summary = useMemo(() => {
    const total = orders.length;
    const delivered = orders.filter(
      (o) => (o.status || '').toLowerCase() === 'delivered'
    ).length;
    const inTransit = orders.filter((o) => {
      const s = (o.status || '').toLowerCase();
      return s.includes('ship') || s.includes('out for delivery');
    }).length;
    const revenue = orders.reduce((acc, o) => acc + (Number(o.amount) || 0), 0);
    return { total, pending: total - delivered, inTransit, delivered, revenue };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const s = (order.status || '').toLowerCase().trim();
      if (statusFilter !== 'all') {
        if (statusFilter === 'delivered' && s !== 'delivered') return false;
        if (statusFilter === 'placed' && s !== 'order placed' && s !== 'packing') return false;
        if (statusFilter === 'transit' && !s.includes('ship') && !s.includes('out for delivery'))
          return false;
      }
      if (paymentFilter === 'paid' && !order.payment) return false;
      if (paymentFilter === 'pending' && order.payment) return false;

      if (!q) return true;
      const fullName = `${order.address?.firstName || ''} ${order.address?.lastName || ''}`.toLowerCase();
      const matchesId = (order._id || '').toLowerCase().includes(q);
      const matchesPhone = (order.address?.phone || '').toLowerCase().includes(q);
      const matchesItem = (order.items || []).some((it) =>
        (it.name || '').toLowerCase().includes(q)
      );
      return fullName.includes(q) || matchesId || matchesPhone || matchesItem;
    });
  }, [orders, searchQuery, statusFilter, paymentFilter]);

  const copyId = (id) => {
    if (!id) return;
    navigator.clipboard?.writeText(id);
    toast.success('Order ID copied');
  };

  return (
    <div className="space-y-6 admin-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders Management</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Track, filter, and update fulfillment status for all customer orders.
          </p>
        </div>
        <button
          type="button"
          onClick={() => fetchAllOrders(true)}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 bg-white text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 4 23 10 17 10" />
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
          </svg>
          Refresh Orders
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
            Total Orders
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{summary.total}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-600">
            Open / Pending
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{summary.pending}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600">
            Delivered
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{summary.delivered}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8d4f6e]">
            Gross Revenue
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {currency}
            {summary.revenue.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Search & Filters Card */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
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
            placeholder="Search order ID, customer, phone, or product..."
            className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg bg-gray-50/50 focus:bg-white focus:border-[#C586A5] focus:outline-none focus:ring-1 focus:ring-[#C586A5]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: 'all', label: 'All' },
            { key: 'placed', label: 'Placed / Packing' },
            { key: 'transit', label: 'In Transit' },
            { key: 'delivered', label: 'Delivered' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                statusFilter === tab.key
                  ? 'bg-[#ffebf5] border-[#C586A5] text-gray-900'
                  : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium border border-gray-300 rounded-lg bg-white text-gray-700 cursor-pointer"
          >
            <option value="all">All Payments</option>
            <option value="paid">Paid Online</option>
            <option value="pending">Pending / COD</option>
          </select>
        </div>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-white border border-gray-200 rounded-xl p-6 animate-pulse space-y-3"
            >
              <div className="h-4 bg-gray-100 rounded w-1/4" />
              <div className="h-10 bg-gray-100 rounded w-full" />
            </div>
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl py-16 px-6 text-center">
          <img
            src={assets.parcel_icon}
            alt="No orders"
            className="w-12 h-12 mx-auto opacity-50 mb-3"
          />
          <h3 className="text-base font-semibold text-gray-900">No orders found</h3>
          <p className="text-sm text-gray-500 mt-1">
            {orders.length === 0
              ? 'Customer orders will appear here as soon as someone places one.'
              : 'Try clearing your search or status filters.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order, orderIndex) => {
            const firstThumb = Array.isArray(order.items?.[0]?.image)
              ? order.items[0].image[0]
              : order.items?.[0]?.image;
            const customerName =
              `${order.address?.firstName || ''} ${order.address?.lastName || ''}`.trim() ||
              'Customer';

            return (
              <div
                key={order._id || orderIndex}
                className="bg-white border border-gray-200 rounded-xl shadow-2xs hover:shadow-sm transition-shadow overflow-hidden"
              >
                {/* Order Card Header Strip */}
                <div className="px-5 py-3 bg-gray-50/80 border-b border-gray-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => copyId(order._id)}
                      className="font-mono font-bold text-gray-900 hover:text-[#8d4f6e] cursor-pointer"
                      title="Copy Order ID"
                    >
                      #{order._id ? order._id.slice(-8).toUpperCase() : orderIndex + 1}
                    </button>
                    <span className="text-gray-300">|</span>
                    <span className="text-gray-600">
                      {order.date
                        ? new Date(order.date).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '—'}
                    </span>
                    <span className="text-gray-300 hidden sm:inline">|</span>
                    <span className="hidden sm:inline text-gray-600">
                      {order.items?.length || 0}{' '}
                      {(order.items?.length || 0) === 1 ? 'item' : 'items'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                        order.payment
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          order.payment ? 'bg-emerald-500' : 'bg-amber-500'
                        }`}
                      />
                      {order.payment ? 'Paid' : 'Pending'} · {order.paymentMethod}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                  {/* Parcel + Items */}
                  <div className="lg:col-span-5 flex items-start gap-4 min-w-0">
                    <div className="w-14 h-14 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden shrink-0">
                      <img
                        src={firstThumb || assets.parcel_icon}
                        alt="Order preview"
                        className={firstThumb ? 'w-full h-full object-cover' : 'w-8 h-8'}
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      {(order.items || []).map((item, idx) => (
                        <p key={idx} className="text-sm font-medium text-gray-900 truncate">
                          {item.name}{' '}
                          <span className="text-gray-500 font-normal">
                            × {item.quantity}
                          </span>
                          <span className="ml-1.5 inline-block px-1.5 py-0.5 text-[10px] font-semibold bg-gray-100 text-gray-600 rounded">
                            {item.size}
                          </span>
                        </p>
                      ))}
                    </div>
                  </div>

                  {/* Customer Info */}
                  <div className="lg:col-span-3 text-xs text-gray-600 space-y-0.5 border-t lg:border-t-0 pt-3 lg:pt-0 border-gray-100">
                    <p className="text-sm font-semibold text-gray-900">{customerName}</p>
                    <p className="truncate">
                      {order.address?.street}, {order.address?.city}
                    </p>
                    <p>
                      {order.address?.state}, {order.address?.zipcode}
                    </p>
                    {order.address?.phone && (
                      <p className="text-gray-700 font-medium pt-0.5">
                        {order.address.phone}
                      </p>
                    )}
                  </div>

                  {/* Amount */}
                  <div className="lg:col-span-1 flex lg:flex-col items-center lg:items-end justify-between border-t lg:border-t-0 pt-3 lg:pt-0 border-gray-100">
                    <span className="text-xs text-gray-400 lg:hidden">Total</span>
                    <p className="text-base font-bold text-gray-900">
                      {currency}
                      {order.amount}
                    </p>
                  </div>

                  {/* Status Control & Details */}
                  <div className="lg:col-span-3 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center justify-end gap-2">
                    <select
                      onChange={(event) => statusHandler(event, order._id)}
                      disabled={updatingId === order._id}
                      value={order.status}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold border cursor-pointer transition-colors disabled:opacity-60 ${getStatusStyle(
                        order.status
                      )}`}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option
                          key={opt.value}
                          value={opt.value}
                          className="bg-white text-gray-800"
                        >
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer transition-colors shrink-0"
                    >
                      Details
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-gray-200 overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-gray-900">Order Details</h3>
                <p className="text-xs font-mono text-gray-500">#{selectedOrder._id}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-200 cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                    Shipping Address
                  </p>
                  <p className="font-semibold text-gray-900">
                    {selectedOrder.address?.firstName} {selectedOrder.address?.lastName}
                  </p>
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                    {selectedOrder.address?.street}
                    <br />
                    {selectedOrder.address?.city}, {selectedOrder.address?.state}{' '}
                    {selectedOrder.address?.zipcode}
                    <br />
                    {selectedOrder.address?.country}
                  </p>
                  <p className="text-xs font-medium text-gray-800 mt-2">
                    Phone: {selectedOrder.address?.phone || '—'}
                  </p>
                  {selectedOrder.address?.email && (
                    <p className="text-xs text-gray-600">
                      Email: {selectedOrder.address.email}
                    </p>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 flex flex-col justify-between">
                  <div className="space-y-2 text-xs">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                      Order Summary
                    </p>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Method</span>
                      <span className="font-semibold text-gray-900">
                        {selectedOrder.paymentMethod}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Payment Status</span>
                      <span className="font-semibold text-gray-900">
                        {selectedOrder.payment ? 'Paid' : 'Pending'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Order Status</span>
                      <span className="font-semibold text-gray-900">
                        {selectedOrder.status}
                      </span>
                    </div>
                  </div>
                  <div className="border-t border-gray-200 pt-2 mt-3 flex justify-between text-sm font-bold text-gray-900">
                    <span>Total Amount</span>
                    <span>
                      {currency}
                      {selectedOrder.amount}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2.5">
                  Ordered Items ({selectedOrder.items?.length || 0})
                </p>
                <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden">
                  {(selectedOrder.items || []).map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 flex items-center gap-3.5 bg-white"
                    >
                      <img
                        src={Array.isArray(item.image) ? item.image[0] : item.image}
                        alt={item.name}
                        className="w-12 h-12 rounded-lg object-cover border border-gray-200 bg-gray-50 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          Size: {item.size} · Qty: {item.quantity} · {currency}
                          {item.price} each
                        </p>
                      </div>
                      <p className="text-sm font-bold text-gray-900">
                        {currency}
                        {item.price * item.quantity}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-5 py-2 rounded-lg bg-black text-white text-xs font-semibold hover:bg-gray-800 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
