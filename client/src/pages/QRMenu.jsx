import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { Crown, Search, Star, Info, ShoppingCart, Plus, Minus, Trash2, X, CheckCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

const CATEGORIES = ['All', 'Starters', 'Main Course', 'Drinks', 'Desserts'];
const categoryEmoji = { Starters: '🥗', 'Main Course': '🍛', Drinks: '🍹', Desserts: '🍰', All: '✨' };

const QRMenu = () => {
  const { tableId } = useParams();
  const [menu, setMenu] = useState([]);
  const [tables, setTables] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  
  // Cart State
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [isPlacing, setIsPlacing] = useState(false);
  const [selectedTable, setSelectedTable] = useState(tableId !== 'default' ? tableId : '');

  useEffect(() => {
    fetchMenu();
    if (tableId === 'default') fetchTables();
  }, [tableId]);

  const fetchMenu = async () => {
    try {
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/menu/public/${tableId}`);
      setMenu(data);
    } catch (error) {
      console.error('Error fetching menu');
    } finally {
      setLoading(false);
    }
  };

  const fetchTables = async () => {
    try {
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/tables/public`);
      setTables(data);
    } catch (e) {
      console.error(e);
    }
  };

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(i => i._id === item._id);
      if (existing) {
        return prev.map(i => i._id === item._id ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { ...item, qty: 1 }];
    });
    toast.success(`${item.name} added to order!`, { icon: '🍽️' });
    setSelectedItem(null);
  };

  const updateQty = (id, change) => {
    setCart(prev => prev.map(i => {
      if (i._id === id) {
        const newQty = i.qty + change;
        return newQty > 0 ? { ...i, qty: newQty } : i;
      }
      return i;
    }));
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(i => i._id !== id));
  };

  const placeOrder = async () => {
    if (!selectedTable) return toast.error('Please select your table number first.');
    if (cart.length === 0) return;
    
    setIsPlacing(true);
    try {
      const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
      await axios.post(`${import.meta.env.VITE_API_URL}/orders/public`, {
        tableId: selectedTable,
        items: cart.map(i => ({ menuItem: i._id, qty: i.qty, note: '' })),
        totalAmount
      });
      toast.success('Order sent to the kitchen successfully! 🎉', { duration: 4000 });
      setCart([]);
      setShowCart(false);
    } catch (error) {
      toast.error('Failed to place order. Please call a waiter.');
    } finally {
      setIsPlacing(false);
    }
  };

  const filtered = menu.filter(item => {
    const matchCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#0a0a0c' }}>
      <div className="text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto animate-float"
          style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', boxShadow: '0 8px 30px rgba(245,158,11,0.4)' }}>
          <Crown size={28} className="text-black" />
        </div>
        <div className="w-8 h-8 border-2 border-gold-400 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-zinc-500 text-sm">Loading menu...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(160deg, #0a0a0c 0%, #0f0e16 40%, #0a0a0c 100%)' }}>
      {/* Ambient glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.06) 0%, transparent 70%)', filter: 'blur(60px)' }} />

      {/* ── Sticky Header ── */}
      <header className="sticky top-0 z-30 backdrop-blur-xl"
        style={{ background: 'rgba(10,10,12,0.85)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        {/* Brand Bar */}
        <div className="flex items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
              <Crown size={18} className="text-black" />
            </div>
            <div>
              <h1 className="font-bold text-white text-sm" style={{ fontFamily: 'Playfair Display, serif' }}>
                Grand Hotel
              </h1>
              <p className="text-[10px] text-gold-500/60 uppercase tracking-widest">Digital Ordering</p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-semibold"
            style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', color: '#fbbf24' }}>
            <Star size={11} fill="currentColor" />
            {tableId === 'default' ? 'Pick Table in Cart' : `Table ${tableId?.slice(-4)}`}
          </div>
        </div>

        {/* Search */}
        <div className="px-5 pb-3">
          <div className="relative">
            <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              className="w-full pl-10 pr-4 py-3 rounded-xl text-sm"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: '#fafafa',
                outline: 'none',
              }}
              placeholder="Search dishes..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 px-5 pb-4 overflow-x-auto scrollbar-hide">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-300"
              style={selectedCategory === cat ? {
                background: 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(217,119,6,0.1))',
                color: '#fbbf24',
                border: '1px solid rgba(245,158,11,0.3)',
              } : {
                background: 'rgba(255,255,255,0.04)',
                color: '#71717a',
                border: '1px solid rgba(255,255,255,0.06)',
              }}
            >
              {categoryEmoji[cat]} {cat}
            </button>
          ))}
        </div>
      </header>

      {/* ── Menu Items ── */}
      <main className="px-5 py-6 max-w-2xl mx-auto space-y-4 pb-32">
        {filtered.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-5xl mb-4">🍽️</p>
            <p className="text-zinc-500">No items found</p>
          </div>
        ) : (
          filtered.map((item, i) => (
            <div
              key={item._id}
              className="flex gap-4 p-4 rounded-2xl transition-all duration-300 cursor-pointer animate-slide-up"
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)',
                animationDelay: `${i * 30}ms`,
              }}
              onClick={() => setSelectedItem(item)}
            >
              <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0"
                style={{ background: 'rgba(255,255,255,0.04)' }}>
                {item.image ? (
                  <img src={item.image.startsWith('http') ? item.image : `${import.meta.env.VITE_SOCKET_URL}/uploads/${item.image}`} alt={item.name}
                    className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl">
                    {categoryEmoji[item.category]}
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-bold text-white text-base leading-tight">{item.name}</h3>
                    <span className="text-gold-400 font-bold text-lg whitespace-nowrap">₹{item.price}</span>
                  </div>
                  <p className="text-zinc-500 text-xs leading-relaxed line-clamp-2 mb-3">{item.description}</p>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-lg text-zinc-500"
                    style={{ background: 'rgba(255,255,255,0.04)' }}>
                    {categoryEmoji[item.category]} {item.category}
                  </span>
                  <button className="flex items-center gap-1 text-[11px] text-zinc-500 hover:text-gold-400 transition-colors bg-white/5 px-3 py-1.5 rounded-lg border border-white/10">
                    <Plus size={12} /> Add
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </main>

      {/* ── Item Detail Modal ── */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)' }}
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl overflow-hidden animate-slide-up"
            style={{ background: '#131316', border: '1px solid rgba(255,255,255,0.1)' }}
            onClick={e => e.stopPropagation()}
          >
            {selectedItem.image && (
              <div className="h-56 overflow-hidden relative">
                <img src={selectedItem.image.startsWith('http') ? selectedItem.image : `${import.meta.env.VITE_SOCKET_URL}/uploads/${selectedItem.image}`} alt={selectedItem.name}
                  className="w-full h-full object-cover" />
                <button onClick={() => setSelectedItem(null)} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-white border border-white/20">
                  <X size={16} />
                </button>
              </div>
            )}
            <div className="p-6">
              <div className="flex justify-between items-start mb-3">
                <h2 className="text-xl font-bold text-white" style={{ fontFamily: 'Playfair Display, serif' }}>
                  {selectedItem.name}
                </h2>
                <span className="text-gold-400 font-bold text-xl">₹{selectedItem.price}</span>
              </div>
              <p className="text-zinc-400 text-sm leading-relaxed mb-6">{selectedItem.description}</p>
              
              <button 
                onClick={() => addToCart(selectedItem)} 
                className="w-full py-3.5 rounded-xl text-black font-bold transition-all flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}
              >
                <Plus size={18} /> Add to Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Cart Modal ── */}
      {showCart && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end p-4 sm:items-center sm:p-0"
          style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)' }}
          onClick={() => setShowCart(false)}
        >
          <div
            className="w-full max-w-md max-h-[85vh] rounded-3xl overflow-hidden flex flex-col animate-slide-up"
            style={{ background: '#131316', border: '1px solid rgba(255,255,255,0.1)' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="px-6 py-5 border-b flex items-center justify-between" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              <h2 className="font-bold text-white text-lg flex items-center gap-2">
                <ShoppingCart size={18} className="text-gold-400" /> Your Order
              </h2>
              <button onClick={() => setShowCart(false)} className="p-2 rounded-xl text-zinc-500 hover:text-white hover:bg-white/[0.06] transition-all">
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-hide">
              {cart.map((item, i) => (
                <div key={i} className="flex gap-4 p-3 rounded-2xl bg-white/[0.02] border border-white/[0.04]">
                  <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
                     {item.image ? (
                        <img src={item.image.startsWith('http') ? item.image : `${import.meta.env.VITE_SOCKET_URL}/uploads/${item.image}`} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xl bg-white/5">{categoryEmoji[item.category]}</div>
                      )}
                  </div>
                  <div className="flex-1 min-w-0 py-1">
                    <p className="font-bold text-white text-sm truncate">{item.name}</p>
                    <p className="text-gold-400 text-sm font-semibold mb-2">₹{item.price}</p>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-3 bg-black/40 rounded-lg px-2 py-1 border border-white/5">
                        <button onClick={() => updateQty(item._id, -1)} className="text-zinc-400 hover:text-white p-1">
                          <Minus size={14} />
                        </button>
                        <span className="text-white font-bold text-sm min-w-[1ch] text-center">{item.qty}</span>
                        <button onClick={() => updateQty(item._id, 1)} className="text-zinc-400 hover:text-white p-1">
                          <Plus size={14} />
                        </button>
                      </div>
                      <button onClick={() => removeFromCart(item._id)} className="text-red-400 hover:text-red-300 p-1.5 ml-auto">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              
              {tableId === 'default' && (
                <div className="mt-4 pt-4 border-t border-white/5">
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Select Your Table</label>
                  <select 
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-gold-500/50"
                    value={selectedTable}
                    onChange={e => setSelectedTable(e.target.value)}
                  >
                    <option value="" className="text-black">-- Select Table --</option>
                    {tables.map(t => (
                      <option key={t._id} value={t._id} className="text-black">Table {t.tableNumber}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="p-6 bg-black/40 border-t border-white/5 backdrop-blur-xl">
              <div className="flex justify-between font-bold text-lg mb-4">
                <span className="text-white">Total</span>
                <span className="text-gold-400">₹{totalAmount.toFixed(2)}</span>
              </div>
              <button
                onClick={placeOrder}
                disabled={isPlacing || cart.length === 0}
                className="w-full py-4 rounded-xl text-black font-bold transition-all flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}
              >
                {isPlacing ? (
                  <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                ) : (
                  <>
                    <CheckCircle size={18} /> Place Order Now
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Bottom Floating Cart Button ── */}
      {cart.length > 0 && !showCart && (
        <div className="fixed bottom-0 inset-x-0 p-5 z-40 animate-slide-up"
          style={{ background: 'linear-gradient(to top, rgba(10,10,12,1) 60%, transparent)' }}>
          <div className="max-w-2xl mx-auto">
            <button
              onClick={() => setShowCart(true)}
              className="w-full flex items-center justify-between p-4 rounded-2xl shadow-xl shadow-gold-500/10 transition-all active:scale-[0.98]"
              style={{
                background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-black/20 rounded-xl flex items-center justify-center relative">
                  <ShoppingCart size={18} className="text-black" />
                  <span className="absolute -top-2 -right-2 bg-white text-black text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-amber-500">
                    {totalItems}
                  </span>
                </div>
                <div className="text-left">
                  <p className="text-black font-bold text-sm">View Order</p>
                  <p className="text-black/70 text-xs font-medium">{totalItems} items</p>
                </div>
              </div>
              <div className="font-bold text-black text-lg">
                ₹{totalAmount.toFixed(2)}
              </div>
            </button>
          </div>
        </div>
      )}
      
      {/* Wave for Waiter fallback if cart is empty */}
      {cart.length === 0 && (
         <div className="fixed bottom-0 inset-x-0 p-5 z-40"
          style={{ background: 'linear-gradient(to top, rgba(10,10,12,1) 60%, transparent)' }}>
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-3 p-4 rounded-2xl"
              style={{
                background: 'linear-gradient(135deg, rgba(245,158,11,0.12), rgba(217,119,6,0.08))',
                border: '1px solid rgba(245,158,11,0.2)'
              }}>
              <Crown size={20} className="text-gold-400 animate-float shrink-0" />
              <div className="flex-1">
                <p className="text-white font-semibold text-sm">Hungry?</p>
                <p className="text-zinc-400 text-xs">Tap any dish to add it to your order</p>
              </div>
              <div className="text-2xl animate-float">🍽️</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QRMenu;
