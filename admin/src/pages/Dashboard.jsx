import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { backendUrl, currency } from '../App';

const normalizeStatus = (status = '') => {
  const s = status.toLowerCase().trim();
  if (s === 'delivered') return 'Delivered';
  if (s.includes('out for delivery')) return 'Out for Delivery';
  if (s.includes('ship')) return 'Shipped';
  if (s.includes('pack')) return 'Packing';
  return 'Order Placed';
};

const getStatusPillClasses = (status = '') => {
  const norm = normalizeStatus(status);
  if (norm === 'Delivered') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (norm === 'Out for Delivery' || norm === 'Packing')
    return 'bg-amber-50 text-amber-700 border-amber-200';
  if (norm === 'Shipped') return 'bg-[#ffebf5] text-[#8d4f6e] border-[#C586A5]/40';
  return 'bg-gray-100 text-gray-700 border-gray-200';
};

const Dashboard = ({ token }) => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [ordersRes, productsRes] = await Promise.all([
        axios.get(`${backendUrl}/api/order/list`, { headers: { token } }),
        axios.get(`${backendUrl}/api/product/list`),
      ]);
      if (ordersRes.data.success) {
        setOrders([...(ordersRes.data.data || [])].reverse());
      }
      if (productsRes.data.success) {
        setProducts(productsRes.data.data || []);
      }
    } catch (error) {
      console.error('Dashboard fetch error:', error);
      toast.error('Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token]);

  const metrics = useMemo(() => {
    const totalRevenue = orders.reduce(
      (sum, o) => sum + (Number(o.amount) || 0),
      0
    );
    const deliveredOrders = orders.filter(
      (o) => normalizeStatus(o.status) === 'Delivered'
    ).length;
    const pendingOrders = orders.length - deliveredOrders;
    const paidOrders = orders.filter((o) => o.payment).length;

    const statusCounts = {
      'Order Placed': 0,
      Packing: 0,
      Shipped: 0,
      'Out for Delivery': 0,
      Delivered: 0,
    };
    orders.forEach((o) => {
      const k = normalizeStatus(o.status);
      statusCounts[k] = (statusCounts[k] || 0) + 1;
    });

    const categoryCounts = {};
    products.forEach((p) => {
      const cat = p.category || 'Other';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    return {
      totalRevenue,
      deliveredOrders,
      pendingOrders,
      paidOrders,
      statusCounts,
      categoryCounts,
    };
  }, [orders, products]);

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: `${currency}${metrics.totalRevenue.toLocaleString('en-IN')}`,
      sub: `${metrics.paidOrders} paid online`,
      accent: 'bg-[#ffebf5] text-[#a35b7e] border-[#C586A5]/30',
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="1" x2="12" y2="23" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      ),
    },
    {
      label: 'Total Orders',
      value: orders.length,
      sub: `${metrics.deliveredOrders} delivered`,
      accent: 'bg-gray-100 text-gray-800 border-gray-200',
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      ),
    },
    {
      label: 'Pending Deliveries',
      value: metrics.pendingOrders,
      sub: 'Awaiting completion',
      accent: 'bg-amber-50 text-amber-700 border-amber-200',
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="1" y="3" width="15" height="13" />
          <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
          <circle cx="5.5" cy="18.5" r="2.5" />
          <circle cx="18.5" cy="18.5" r="2.5" />
        </svg>
      ),
    },
    {
      label: 'Total Products',
      value: products.length,
      sub: `${products.filter((p) => p.bestseller).length} bestsellers`,
      accent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
      ),
    },
  ];

  const statusBars = [
    { label: 'Order Placed', color: 'bg-gray-600' },
    { label: 'Packing', color: 'bg-amber-500' },
    { label: 'Shipped', color: 'bg-[#C586A5]' },
    { label: 'Out for Delivery', color: 'bg-orange-500' },
    { label: 'Delivered', color: 'bg-emerald-500' },
  ];

  return (
    <div className="space-y-6 admin-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Monitor store sales, fulfillment status, and product inventory in real time.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 bg-white text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 4 23 10 17 10" />
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
            </svg>
            Refresh
          </button>
          <Link
            to="/add"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-black text-white text-xs sm:text-sm font-medium hover:bg-gray-800 transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Product
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card) => (
          <div
            key={card.label}
            className="bg-white border border-gray-200 rounded-xl p-5 shadow-2xs hover:shadow-sm transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                  {card.label}
                </p>
                <p className="text-2xl font-bold text-gray-900 mt-2">
                  {loading ? '—' : card.value}
                </p>
                <p className="text-xs text-gray-500 mt-1">{card.sub}</p>
              </div>
              <div
                className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${card.accent}`}
              >
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Middle Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Status Distribution */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-semibold text-gray-900">
                Order Fulfillment Breakdown
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Distribution of orders across delivery stages
              </p>
            </div>
            <Link
              to="/orders"
              className="text-xs font-semibold text-[#8d4f6e] hover:underline"
            >
              View all orders →
            </Link>
          </div>
          <div className="space-y-4">
            {statusBars.map((bar) => {
              const count = metrics.statusCounts[bar.label] || 0;
              const pct = orders.length
                ? Math.round((count / orders.length) * 100)
                : 0;
              return (
                <div key={bar.label}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-gray-700">{bar.label}</span>
                    <span className="text-gray-500 font-semibold">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${bar.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  Catalog by Category
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Active product listings
                </p>
              </div>
              <Link
                to="/list"
                className="text-xs font-semibold text-[#8d4f6e] hover:underline"
              >
                Manage →
              </Link>
            </div>

            {Object.keys(metrics.categoryCounts).length === 0 ? (
              <p className="text-sm text-gray-400 py-8 text-center">
                No products listed yet.
              </p>
            ) : (
              <div className="space-y-3">
                {Object.entries(metrics.categoryCounts).map(([cat, count]) => {
                  const pct = products.length
                    ? Math.round((count / products.length) * 100)
                    : 0;
                  return (
                    <div
                      key={cat}
                      className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-100"
                    >
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{cat}</p>
                        <p className="text-[11px] text-gray-500">{pct}% of catalog</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#ffebf5] text-[#8d4f6e] border border-[#C586A5]/30">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <Link
            to="/add"
            className="mt-5 w-full py-2.5 rounded-lg border border-dashed border-[#C586A5] bg-[#ffebf5]/40 hover:bg-[#ffebf5] text-[#8d4f6e] text-xs font-semibold text-center transition-colors"
          >
            + Add New Product to Store
          </Link>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Recent Orders</h2>
            <p className="text-xs text-gray-500">Latest customer purchases</p>
          </div>
          <Link
            to="/orders"
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50"
          >
            View All Orders
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-gray-400">
            Loading recent orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            No orders placed yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-[11px] uppercase tracking-wider text-gray-500 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 font-semibold">Order ID</th>
                  <th className="px-6 py-3 font-semibold">Customer</th>
                  <th className="px-6 py-3 font-semibold">Items</th>
                  <th className="px-6 py-3 font-semibold">Date</th>
                  <th className="px-6 py-3 font-semibold">Amount</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.slice(0, 6).map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="px-6 py-3.5 font-mono text-xs font-semibold text-gray-800">
                      #{order._id?.slice(-8).toUpperCase()}
                    </td>
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-gray-900">
                        {`${order.address?.firstName || ''} ${order.address?.lastName || ''}`.trim() ||
                          'Customer'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {order.address?.city || ''}
                      </p>
                    </td>
                    <td className="px-6 py-3.5 text-gray-600">
                      {order.items?.length || 0}{' '}
                      {(order.items?.length || 0) === 1 ? 'item' : 'items'}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-gray-600">
                      {order.date
                        ? new Date(order.date).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-gray-900">
                      {currency}
                      {order.amount}
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusPillClasses(
                          order.status
                        )}`}
                      >
                        {normalizeStatus(order.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
