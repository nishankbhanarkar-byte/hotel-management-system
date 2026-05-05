import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
  TrendingUp,
  Users,
  Clock,
  ShoppingCart,
  ArrowUpRight,
  Activity,
  CheckCircle2,
  AlertCircle,
  Utensils,
  Crown
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalOrders: 0,
    activeTables: 0,
    totalRevenue: 0,
    pendingOrders: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [ordersRes, tablesRes, billsRes] = await Promise.all([
        axios.get(`${import.meta.env.VITE_API_URL}/orders`),
        axios.get(`${import.meta.env.VITE_API_URL}/tables`),
        axios.get(`${import.meta.env.VITE_API_URL}/bills`),
      ]);

      const revenue = billsRes.data.reduce((sum, b) => sum + (b.total || 0), 0);
      const active = tablesRes.data.filter(t => t.status === 'Occupied').length;
      const pending = ordersRes.data.filter(o => o.status === 'Pending' || o.status === 'Preparing').length;
      const recent = ordersRes.data.slice(0, 5);

      setStats({
        totalOrders: ordersRes.data.length,
        activeTables: active,
        totalRevenue: revenue,
        pendingOrders: pending,
        totalTables: tablesRes.data.length
      });
      setRecentOrders(recent);
    } catch (error) {
      console.error('Error fetching stats');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Revenue',
      value: `₹${stats.totalRevenue.toFixed(2)}`,
      icon: TrendingUp,
      change: '+12.5%',
      sub: 'vs. yesterday',
      positive: true,
      gradient: 'from-gold-500/20 via-gold-600/10 to-transparent',
      border: 'border-gold-500/20',
      iconBg: 'bg-gold-500/15',
      iconColor: 'text-gold-400',
    },
    {
      title: 'Active Tables',
      value: `${stats.activeTables} / ${stats.totalTables || 20}`,
      icon: Users,
      change: `${stats.activeTables} occupied`,
      sub: 'right now',
      positive: true,
      gradient: 'from-blue-500/20 via-blue-600/10 to-transparent',
      border: 'border-blue-500/20',
      iconBg: 'bg-blue-500/15',
      iconColor: 'text-blue-400',
    },
    {
      title: 'Pending Orders',
      value: stats.pendingOrders,
      icon: Clock,
      change: `Avg. 15 min`,
      sub: 'prep time',
      positive: stats.pendingOrders < 5,
      gradient: 'from-amber-500/20 via-amber-600/10 to-transparent',
      border: 'border-amber-500/20',
      iconBg: 'bg-amber-500/15',
      iconColor: 'text-amber-400',
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders,
      icon: ShoppingCart,
      change: 'Today',
      sub: 'all orders served',
      positive: true,
      gradient: 'from-purple-500/20 via-purple-600/10 to-transparent',
      border: 'border-purple-500/20',
      iconBg: 'bg-purple-500/15',
      iconColor: 'text-purple-400',
    },
  ];

  const getOrderStatusColor = (status) => {
    const map = {
      Pending: 'badge-pending',
      Preparing: 'badge-preparing',
      Ready: 'badge-ready',
      Completed: 'badge-completed',
      Served: 'badge-completed',
    };
    return map[status] || 'badge-completed';
  };

  const SkeletonCard = () => (
    <div className="glass-card p-6">
      <div className="flex justify-between items-start mb-4">
        <div className="skeleton w-12 h-12 rounded-xl" />
        <div className="skeleton w-16 h-5 rounded" />
      </div>
      <div className="skeleton w-20 h-7 rounded mb-2" />
      <div className="skeleton w-32 h-4 rounded" />
    </div>
  );

  return (
    <div className="space-y-8 animate-fade-in">
      {/* ── Header ── */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Crown size={16} className="text-gold-400" />
            <span className="text-xs font-semibold text-gold-400/70 uppercase tracking-widest">Command Center</span>
          </div>
          <h1 className="page-title text-4xl" style={{ fontFamily: 'Playfair Display, serif' }}>
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'},
            <span className="text-gradient-gold"> {user?.name?.split(' ')[0] || 'Team'}</span>
          </h1>
          <p className="page-subtitle mt-1">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl"
          style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)' }}>
          <div className="live-dot" />
          <span className="text-green-400 text-xs font-semibold">All Systems Live</span>
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {loading ? (
          [1, 2, 3, 4].map(i => <SkeletonCard key={i} />)
        ) : (
          statCards.map((stat, i) => (
            <div
              key={i}
              className={`stat-card bg-gradient-to-br ${stat.gradient} border ${stat.border} animate-slide-up`}
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="flex justify-between items-start mb-5">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.iconBg}`}>
                  <stat.icon size={22} className={stat.iconColor} />
                </div>
                <div className={`flex items-center gap-1 text-xs font-semibold ${stat.positive ? 'text-green-400' : 'text-red-400'}`}>
                  <ArrowUpRight size={14} />
                  {stat.change}
                </div>
              </div>
              <p className="text-3xl font-bold text-white mb-1">{stat.value}</p>
              <p className="text-zinc-500 text-sm font-medium">{stat.title}</p>
              <p className="text-zinc-600 text-xs mt-1">{stat.sub}</p>
            </div>
          ))
        )}
      </div>

      {/* ── Bottom Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Recent Orders */}
        <div className="lg:col-span-2 glass-card animate-slide-up" style={{ animationDelay: '200ms' }}>
          <div className="px-6 py-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gold-500/10 flex items-center justify-center">
                  <Activity size={18} className="text-gold-400" />
                </div>
                <div>
                  <h2 className="font-bold text-white text-base">Recent Orders</h2>
                  <p className="text-zinc-500 text-xs">Live activity feed</p>
                </div>
              </div>
              <div className="live-dot" />
            </div>
          </div>

          <div className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
            {loading ? (
              [1, 2, 3].map(i => (
                <div key={i} className="px-6 py-4 flex items-center gap-4">
                  <div className="skeleton w-10 h-10 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton w-32 h-4 rounded" />
                    <div className="skeleton w-48 h-3 rounded" />
                  </div>
                  <div className="skeleton w-20 h-6 rounded-full" />
                </div>
              ))
            ) : recentOrders.length > 0 ? (
              recentOrders.map((order, i) => (
                <div key={order._id} className="px-6 py-4 flex items-center gap-4 hover:bg-white/[0.02] transition-colors"
                  style={{ animationDelay: `${i * 50}ms` }}>
                  <div className="w-10 h-10 rounded-xl bg-gold-500/10 flex items-center justify-center shrink-0">
                    <Utensils size={16} className="text-gold-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white">Table {order.tableId?.tableNumber || 'N/A'}</p>
                    <p className="text-xs text-zinc-500 truncate">
                      {order.items?.length} item{order.items?.length !== 1 ? 's' : ''} ·
                      {new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-white text-sm">₹{order.totalAmount.toFixed(2)}</span>
                    <span className={getOrderStatusColor(order.status)}>{order.status}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-6 py-16 text-center">
                <ShoppingCart size={40} className="mx-auto text-zinc-700 mb-3" />
                <p className="text-zinc-500 text-sm">No orders yet today</p>
              </div>
            )}
          </div>
        </div>

        {/* Kitchen Status */}
        <div className="glass-card animate-slide-up" style={{ animationDelay: '300ms' }}>
          <div className="px-6 py-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gold-500/10 flex items-center justify-center">
                <Crown size={18} className="text-gold-400" />
              </div>
              <div>
                <h2 className="font-bold text-white text-base">Hotel Status</h2>
                <p className="text-zinc-500 text-xs">Real-time operations</p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {[
              { label: 'Rush Hour Status', value: stats.pendingOrders > 8 ? 'BUSY' : 'NORMAL', ok: stats.pendingOrders <= 8 },
              { label: 'Kitchen Queue', value: `${stats.pendingOrders} orders`, ok: stats.pendingOrders < 10 },
              { label: 'Tables Occupied', value: `${stats.activeTables} / ${stats.totalTables || 20}`, ok: true },
            ].map((item, i) => (
              <div key={i} className="flex justify-between items-center p-4 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <span className="text-zinc-400 text-sm">{item.label}</span>
                <div className="flex items-center gap-2">
                  {item.ok
                    ? <CheckCircle2 size={14} className="text-green-400" />
                    : <AlertCircle size={14} className="text-amber-400" />
                  }
                  <span className={`text-xs font-bold ${item.ok ? 'text-green-400' : 'text-amber-400'}`}>
                    {item.value}
                  </span>
                </div>
              </div>
            ))}

            {/* Revenue Meter */}
            <div className="p-4 rounded-xl border-gold bg-gradient-to-br from-gold-500/10 to-transparent"
              style={{ border: '1px solid rgba(245,158,11,0.2)' }}>
              <p className="text-zinc-400 text-xs uppercase tracking-wider mb-3 font-semibold">Today's Revenue</p>
              <p className="text-3xl font-bold text-gradient-gold">₹{stats.totalRevenue.toFixed(2)}</p>
              <div className="mt-3 h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                <div
                  className="h-full rounded-full transition-all duration-1000"
                  style={{
                    width: `${Math.min((stats.totalRevenue / 50000) * 100, 100)}%`,
                    background: 'linear-gradient(90deg, #f59e0b, #d97706)'
                  }}
                />
              </div>
              <p className="text-zinc-600 text-xs mt-2">Target: ₹50,000</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
