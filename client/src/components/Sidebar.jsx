import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Grid3X3,
  ShoppingCart,
  ChefHat,
  Receipt,
  LogOut,
  Crown,
  Menu,
  X,
  Star
} from 'lucide-react';

const navItems = [
  {
    group: 'Overview',
    items: [
      { path: '/', icon: LayoutDashboard, label: 'Dashboard', roles: ['Admin', 'Waiter', 'Chef'] },
    ]
  },
  {
    group: 'Operations',
    items: [
      { path: '/menu', icon: UtensilsCrossed, label: 'Menu', roles: ['Admin', 'Waiter', 'Chef'] },
      { path: '/tables', icon: Grid3X3, label: 'Tables', roles: ['Admin', 'Waiter'] },
      { path: '/orders', icon: ShoppingCart, label: 'Orders', roles: ['Admin', 'Waiter'] },
      { path: '/kitchen', icon: ChefHat, label: 'Kitchen', roles: ['Admin', 'Chef'] },
      { path: '/bills', icon: Receipt, label: 'Billing', roles: ['Admin', 'Waiter'] },
    ]
  }
];

const roleConfig = {
  Admin: { label: 'Administrator', color: 'text-navy-400', gradient: 'from-navy-600/20 to-navy-900/10', badge: 'bg-navy-500/20 text-navy-300 border-navy-500/30' },
  Waiter: { label: 'Floor Staff', color: 'text-jade-400', gradient: 'from-jade-600/20 to-jade-900/10', badge: 'bg-jade-500/20 text-jade-300 border-jade-500/30' },
  Chef: { label: 'Head Chef', color: 'text-ember-400', gradient: 'from-ember-600/20 to-ember-900/10', badge: 'bg-ember-500/20 text-ember-300 border-ember-500/30' },
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const role = user?.role || 'Admin';
  const rc = roleConfig[role] || roleConfig.Admin;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* ── Logo ── */}
      <div className="p-5 border-b border-white/[0.06]">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' }}>
              <Crown size={20} className="text-black" />
            </div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-gold-400 rounded-full animate-pulse" />
          </div>
          {!collapsed && (
            <div className="animate-fade-in">
              <p className="font-bold text-sm tracking-wide text-white" style={{ fontFamily: 'Playfair Display, serif' }}>Grand Hotel</p>
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest">Management</p>
            </div>
          )}
        </div>
      </div>

      {/* ── User Profile ── */}
      {!collapsed && (
        <div className="p-4 mx-3 my-4 rounded-xl border border-gold/20 animate-fade-in"
          style={{ background: 'rgba(245,158,11,0.06)' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm text-black"
              style={{ background: 'linear-gradient(135deg, #fcd34d 0%, #d97706 100%)' }}>
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-white truncate">{user?.name || 'User'}</p>
              <p className={`text-xs ${rc.color}`}>{rc.label}</p>
            </div>
            <Star size={14} className="text-gold-500 shrink-0" />
          </div>
        </div>
      )}

      {/* ── Navigation ── */}
      <nav className="flex-1 px-3 space-y-6 overflow-y-auto scrollbar-hide pb-4">
        {navItems.map((group) => {
          const filteredItems = group.items.filter(item => item.roles.includes(role));
          if (filteredItems.length === 0) return null;

          return (
            <div key={group.group}>
              {!collapsed && (
                <p className="section-label px-4">{group.group}</p>
              )}
              <div className="space-y-1">
                {filteredItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `sidebar-link ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-3' : ''}`
                    }
                    title={collapsed ? item.label : undefined}
                  >
                    <item.icon size={18} className="shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                  </NavLink>
                ))}
              </div>
            </div>
          );
        })}
      </nav>

      {/* ── Footer ── */}
      <div className="p-3 border-t border-white/[0.06]">
        <button
          onClick={handleLogout}
          className={`sidebar-link w-full text-red-500/70 hover:text-red-400 hover:bg-red-500/10 ${collapsed ? 'justify-center px-3' : ''}`}
          title={collapsed ? 'Logout' : undefined}
        >
          <LogOut size={18} className="shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* ── Mobile Hamburger ── */}
      <button
        className="fixed top-4 left-4 z-50 p-2.5 rounded-xl lg:hidden"
        style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle menu"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* ── Mobile Overlay ── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Mobile Sidebar ── */}
      <aside
        className={`fixed top-0 left-0 h-full z-50 w-64 transition-transform duration-300 lg:hidden ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{
          background: '#0f0f12',
          borderRight: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <SidebarContent />
      </aside>

      {/* ── Desktop Sidebar ── */}
      <aside
        className={`hidden lg:flex flex-col h-full flex-shrink-0 transition-all duration-300 ${collapsed ? 'w-[72px]' : 'w-64'}`}
        style={{
          background: '#0f0f12',
          borderRight: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        {/* Collapse Toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute right-0 top-20 translate-x-1/2 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 z-10"
          style={{ background: '#18181b', border: '1px solid rgba(255,255,255,0.1)' }}
          aria-label="Toggle sidebar"
        >
          <Menu size={12} className="text-zinc-400" />
        </button>

        <SidebarContent />
      </aside>
    </>
  );
}
