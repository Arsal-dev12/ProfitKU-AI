import React, { useState, useRef, useEffect } from 'react';
import { useStore, translations } from './store';
import { View, Activity, BusinessIdea, Language } from './types';
import { analyzePricing, generateBusinessIdeas, generateOrEditImage } from './services/geminiService';

declare const google: any;

// --- CONFIGURATION ---
// IMPORTANT: REPLACE THIS WITH YOUR ACTUAL GOOGLE CLIENT ID
const GOOGLE_CLIENT_ID = "939880986434-gmkg0duq4dikn1bd388rvetavaneserg.apps.googleusercontent.com";

// --- Icons ---
const Icons = {
  Home: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>,
  Calculator: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>,
  Tag: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>,
  Chart: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" /></svg>,
  LightBulb: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>,
  Photo: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
  Lock: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>,
  Sparkles: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>,
  Menu: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>,
  LogOut: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
};

// --- Components ---

const LoginPage = () => {
  const { loginWithGoogle } = useStore();

  useEffect(() => {
    // Check if google is available
    if (typeof google !== 'undefined') {
        try {
            google.accounts.id.initialize({
                client_id: GOOGLE_CLIENT_ID,
                callback: (response: any) => {
                    loginWithGoogle(response.credential);
                }
            });
            google.accounts.id.renderButton(
                document.getElementById("google-btn")!,
                { theme: "outline", size: "large", type: "standard", shape: "pill", text: "signin_with" }
            );
        } catch (e) {
            console.error("Google Auth Error:", e);
        }
    }
  }, [loginWithGoogle]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 p-6 relative overflow-hidden">
        {/* Animated Background */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
            <div className="absolute top-[20%] left-[20%] w-[40%] h-[40%] rounded-full bg-blue-600/10 blur-[100px] animate-pulse"></div>
            <div className="absolute bottom-[20%] right-[20%] w-[40%] h-[40%] rounded-full bg-purple-600/10 blur-[100px] animate-pulse" style={{animationDelay: '1s'}}></div>
        </div>

        <div className="bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 p-8 rounded-3xl w-full max-w-md shadow-2xl relative z-10 text-center">
            <div className="mb-8 flex justify-center">
                 <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-900/20">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                 </div>
            </div>
            
            <h1 className="text-3xl font-bold text-white mb-2">ProfitKu AI</h1>
            <p className="text-zinc-400 mb-8">Business Suite for Culinary SMEs (UMKM). <br/>Manage costs, pricing, and create content with AI.</p>

            <div className="flex justify-center mb-6">
                <div id="google-btn"></div>
            </div>
            
            <p className="text-xs text-zinc-600 mt-6">
                By continuing, you agree to our Terms of Service and Privacy Policy.
            </p>
        </div>
    </div>
  );
};

const Sidebar = () => {
  const { currentView, setView, user, isSidebarOpen, toggleSidebar, language, setLanguage, logout } = useStore();
  const t = translations[language];

  const menuItems = [
    { view: View.DASHBOARD, label: t.dashboard, icon: Icons.Home },
    { view: View.HPP, label: t.hpp, icon: Icons.Calculator },
    { view: View.PRICING, label: t.pricing, icon: Icons.Tag },
    { view: View.BEP, label: t.bep, icon: Icons.Chart },
    { view: View.CHEF, label: t.chef, icon: Icons.LightBulb },
    { view: View.MENU_MAGIC, label: t.menu, icon: Icons.Photo, isPro: true },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden" onClick={toggleSidebar}></div>
      )}

      <aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-zinc-950 border-r border-zinc-800 transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 flex flex-col`}>
        <div className="p-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-purple-500">
            ProfitKu AI
          </h1>
          <button onClick={toggleSidebar} className="md:hidden text-zinc-400">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <nav className="flex-1 mt-4 px-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => (
            <button
              key={item.view}
              onClick={() => setView(item.view)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                currentView === item.view
                  ? 'bg-blue-600/10 text-blue-500 border border-blue-600/20'
                  : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'
              }`}
            >
              <item.icon />
              <span className="flex-1 text-left">{item.label}</span>
              {item.isPro && !user?.isPro && <Icons.Lock />}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-zinc-800 bg-zinc-950">
          <div className="flex justify-between items-center mb-4">
             <select 
              value={language} 
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="bg-zinc-900 text-xs text-zinc-400 border border-zinc-800 rounded px-2 py-1"
             >
              {Object.keys(translations).map(l => <option key={l} value={l}>{l}</option>)}
             </select>
             <button onClick={logout} className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1">
                 <Icons.LogOut /> 
                 <span>{t.logout}</span>
             </button>
          </div>
          
          {!user?.isPro && (
            <button
              onClick={() => setView(View.SUBSCRIPTION)}
              className="w-full mb-3 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl text-sm font-semibold shadow-lg shadow-blue-900/20 hover:shadow-blue-900/40 transition-all"
            >
              {t.upgrade}
            </button>
          )}
          <div className="flex items-center space-x-3 text-zinc-400 px-2">
            {user?.picture ? (
                <img src={user.picture} alt="Profile" className="w-8 h-8 rounded-full border border-zinc-700" />
            ) : (
                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold">
                {user?.username ? user.username.substring(0, 2).toUpperCase() : 'US'}
                </div>
            )}
            
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate text-zinc-200">{user?.username || 'User'}</p>
              <p className="text-xs text-zinc-500">{user?.isPro ? 'PRO Plan' : 'Free Plan'}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

// --- Pages ---

const Dashboard = () => {
  const { user, activities, setView, deleteActivity, language } = useStore();
  const t = translations[language];

  const quickLinks = [
    { title: t.hpp, desc: "Calculate costs", color: "from-green-500 to-emerald-700", view: View.HPP, icon: Icons.Calculator },
    { title: t.pricing, desc: "AI Price Analysis", color: "from-blue-500 to-indigo-700", view: View.PRICING, icon: Icons.Tag },
    { title: t.chef, desc: "Get Business Ideas", color: "from-orange-500 to-red-700", view: View.CHEF, icon: Icons.LightBulb },
    { title: t.menu, desc: "AI Food Photos", color: "from-purple-500 to-pink-700", view: View.MENU_MAGIC, icon: Icons.Photo },
  ];

  return (
    <div className="p-6 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white">{t.welcome}, {user?.username?.split(' ')[0] || 'User'}!</h2>
          <p className="text-zinc-400">Here's what's happening with your business today.</p>
        </div>
        {user?.isPro && (
          <span className="px-4 py-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 text-white text-sm font-bold shadow-lg">
            PRO MEMBER
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickLinks.map((link) => (
          <button
            key={link.title}
            onClick={() => setView(link.view)}
            className={`relative overflow-hidden p-6 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-all group text-left`}
          >
            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${link.color} opacity-10 rounded-bl-full group-hover:opacity-20 transition-opacity`}></div>
            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${link.color} flex items-center justify-center text-white mb-4`}>
              <link.icon />
            </div>
            <h3 className="text-lg font-bold text-zinc-100">{link.title}</h3>
            <p className="text-sm text-zinc-500">{link.desc}</p>
          </button>
        ))}
      </div>

      <div className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden">
        <div className="p-6 border-b border-zinc-800">
          <h3 className="text-xl font-bold text-zinc-100">{t.recent}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-zinc-400">
            <thead className="bg-zinc-950 text-zinc-200">
              <tr>
                <th className="px-6 py-4 font-medium">Item</th>
                <th className="px-6 py-4 font-medium">Type</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {activities.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-zinc-600">No activity recorded yet.</td>
                </tr>
              ) : (
                activities.slice(0, 5).map((act) => (
                  <tr key={act.id} className="hover:bg-zinc-800/50">
                    <td className="px-6 py-4 text-white font-medium">{act.itemName}</td>
                    <td className="px-6 py-4">{act.activityType}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 rounded-full text-xs bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {act.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">{new Date(act.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <button onClick={() => deleteActivity(act.id)} className="text-red-500 hover:text-red-400">Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const HPPPage = () => {
  const { addActivity } = useStore();
  const [mode, setMode] = useState<'trading' | 'manufacturing'>('trading');
  
  // Trading States
  const [stockStart, setStockStart] = useState(0);
  const [purchases, setPurchases] = useState(0);
  const [stockEnd, setStockEnd] = useState(0);
  
  // Manufacturing States
  const [rawMaterial, setRawMaterial] = useState(0);
  const [labor, setLabor] = useState(0);
  const [overhead, setOverhead] = useState(0);

  const [result, setResult] = useState<number | null>(null);

  const calculate = () => {
    let hpp = 0;
    if (mode === 'trading') {
      hpp = stockStart + purchases - stockEnd;
    } else {
      hpp = rawMaterial + labor + overhead; // Simplified
    }
    setResult(hpp);
    addActivity({
      itemName: `HPP ${mode === 'trading' ? 'Trading' : 'Manuf'}`,
      activityType: 'HPP',
      status: 'Calculated',
      details: { mode, hpp, timestamp: Date.now() }
    });
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-white mb-6">HPP Calculator</h2>
      
      <div className="flex space-x-4 mb-6">
        <button onClick={() => {setMode('trading'); setResult(null)}} className={`px-4 py-2 rounded-lg font-medium transition-colors ${mode === 'trading' ? 'bg-blue-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'}`}>Trading</button>
        <button onClick={() => {setMode('manufacturing'); setResult(null)}} className={`px-4 py-2 rounded-lg font-medium transition-colors ${mode === 'manufacturing' ? 'bg-blue-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'}`}>Manufacturing</button>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-4">
        {mode === 'trading' ? (
          <>
            <div>
               <label className="block text-sm text-zinc-400 mb-1">Stock Awal (Rp)</label>
               <input type="number" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" value={stockStart} onChange={(e) => setStockStart(Number(e.target.value))} />
            </div>
            <div>
               <label className="block text-sm text-zinc-400 mb-1">Pembelian Bersih (Rp)</label>
               <input type="number" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" value={purchases} onChange={(e) => setPurchases(Number(e.target.value))} />
            </div>
            <div>
               <label className="block text-sm text-zinc-400 mb-1">Stock Akhir (Rp)</label>
               <input type="number" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" value={stockEnd} onChange={(e) => setStockEnd(Number(e.target.value))} />
            </div>
          </>
        ) : (
          <>
             <div>
               <label className="block text-sm text-zinc-400 mb-1">Bahan Baku (Rp)</label>
               <input type="number" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" value={rawMaterial} onChange={(e) => setRawMaterial(Number(e.target.value))} />
            </div>
            <div>
               <label className="block text-sm text-zinc-400 mb-1">Tenaga Kerja Langsung (Rp)</label>
               <input type="number" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" value={labor} onChange={(e) => setLabor(Number(e.target.value))} />
            </div>
            <div>
               <label className="block text-sm text-zinc-400 mb-1">Overhead Pabrik (Rp)</label>
               <input type="number" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" value={overhead} onChange={(e) => setOverhead(Number(e.target.value))} />
            </div>
          </>
        )}

        <button onClick={calculate} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl mt-4">Calculate HPP</button>

        {result !== null && (
          <div className="mt-6 p-4 bg-zinc-950 border border-green-900/30 rounded-xl text-center">
            <p className="text-zinc-500 text-sm">Total HPP</p>
            <p className="text-3xl font-bold text-green-500">Rp {result.toLocaleString()}</p>
          </div>
        )}
      </div>
    </div>
  );
};

const PricingPage = () => {
  const { user, addActivity, language } = useStore();
  const t = translations[language];
  const [product, setProduct] = useState('');
  const [hpp, setHpp] = useState(0);
  const [margin, setMargin] = useState(30);
  const [sellingPrice, setSellingPrice] = useState(0);
  const [analysis, setAnalysis] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSellingPrice(hpp + (hpp * (margin / 100)));
  }, [hpp, margin]);

  const handleAnalyze = async () => {
    if (!product || hpp <= 0) return;
    setLoading(true);
    setAnalysis('');
    try {
      const result = await analyzePricing(product, hpp, sellingPrice, user?.isPro || false);
      setAnalysis(result);
      addActivity({
        itemName: product,
        activityType: 'PRICING',
        status: 'Analyzed',
        details: { hpp, margin, sellingPrice, analysis: result }
      });
    } catch (e) {
      setAnalysis("Error connecting to AI.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
      <div>
        <h2 className="text-2xl font-bold text-white mb-6">Smart Pricing</h2>
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-4">
          <div>
            <label className="block text-sm text-zinc-400 mb-1">Product Name</label>
            <input type="text" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" value={product} onChange={(e) => setProduct(e.target.value)} placeholder="e.g. Kopi Susu Gula Aren" />
          </div>
          <div>
            <label className="block text-sm text-zinc-400 mb-1">HPP (Rp)</label>
            <input type="number" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" value={hpp} onChange={(e) => setHpp(Number(e.target.value))} />
          </div>
          <div>
            <label className="block text-sm text-zinc-400 mb-1">Margin (%) - Desired: {margin}%</label>
            <input type="range" min="0" max="100" className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer" value={margin} onChange={(e) => setMargin(Number(e.target.value))} />
          </div>
          
          <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-800">
             <p className="text-zinc-500 text-sm">Recommended Selling Price</p>
             <p className="text-2xl font-bold text-white">Rp {sellingPrice.toLocaleString()}</p>
          </div>

          <button 
            onClick={handleAnalyze} 
            disabled={loading || !product}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-3 rounded-xl flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            {loading ? <span>{t.loading}</span> : <><Icons.Sparkles /> <span>{t.analyze}</span></>}
          </button>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl h-fit">
        <h3 className="text-lg font-bold text-zinc-200 mb-4 flex items-center space-x-2">
          <span>AI Analysis</span>
          {user?.isPro && <span className="text-xs bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 px-2 py-0.5 rounded">PRO Insight</span>}
        </h3>
        {analysis ? (
          <div className="prose prose-invert text-zinc-300 text-sm leading-relaxed whitespace-pre-line">
            {analysis}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-zinc-600 h-40">
            <Icons.Chart />
            <p className="text-sm mt-2">Enter data and click analyze to get insights.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const ChefPage = () => {
  const { addActivity, language } = useStore();
  const t = translations[language];
  const [mode, setMode] = useState<'trend' | 'custom'>('trend');
  const [input, setInput] = useState('');
  const [budget, setBudget] = useState('1.000.000');
  const [ideas, setIdeas] = useState<BusinessIdea[]>([]);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!input) return;
    setLoading(true);
    setIdeas([]);
    try {
      const result = await generateBusinessIdeas(
        mode === 'trend' ? input : null,
        mode === 'custom' ? input : null,
        budget,
        language
      );
      setIdeas(result);
      if (result.length > 0) {
        addActivity({
            itemName: `Idea: ${result[0].name}`,
            activityType: 'IDEA',
            status: 'Generated',
            details: result
        })
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold text-white mb-6">Food Chef AI</h2>
      
      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl mb-8">
        <div className="flex space-x-4 mb-4">
           <button onClick={() => setMode('trend')} className={`px-4 py-2 rounded-full text-sm font-medium ${mode === 'trend' ? 'bg-orange-600 text-white' : 'bg-zinc-800 text-zinc-400'}`}>Viral Trend Mode</button>
           <button onClick={() => setMode('custom')} className={`px-4 py-2 rounded-full text-sm font-medium ${mode === 'custom' ? 'bg-orange-600 text-white' : 'bg-zinc-800 text-zinc-400'}`}>Ingredients Mode</button>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <input 
            type="text" 
            className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:border-orange-500 focus:outline-none"
            placeholder={mode === 'trend' ? "e.g. Dessert viral Jakarta 2024" : "e.g. Pisang, Coklat, Keju"}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          {mode === 'custom' && (
             <input 
                type="text" 
                className="w-full md:w-48 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:border-orange-500 focus:outline-none"
                placeholder="Budget (Rp)"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
            />
          )}
          <button 
            onClick={handleGenerate}
            disabled={loading}
            className="bg-orange-600 hover:bg-orange-500 text-white font-bold px-8 py-3 rounded-xl disabled:opacity-50"
          >
            {loading ? t.loading : "Generate Ideas"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ideas.map((idea, idx) => (
          <div key={idx} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 hover:border-orange-500/50 transition-colors">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold text-white">{idea.name}</h3>
              <span className={`text-xs px-2 py-1 rounded bg-zinc-800 ${idea.feasibility.includes('High') ? 'text-green-400' : 'text-yellow-400'}`}>{idea.feasibility}</span>
            </div>
            <p className="text-zinc-400 text-sm mb-4 line-clamp-3">{idea.description}</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-zinc-500">
                <span>Est. HPP</span>
                <span className="text-zinc-300">{idea.estimatedHPP}</span>
              </div>
              <div className="flex justify-between text-zinc-500">
                <span>Selling Price</span>
                <span className="text-zinc-300">{idea.sellingPrice}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const MenuMagicPage = () => {
  const { user, setView, addActivity, language } = useStore();
  const t = translations[language];
  const [mode, setMode] = useState<'generate' | 'edit'>('generate');
  const [prompt, setPrompt] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Pro Guard
  if (!user?.isPro) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-zinc-900 rounded-full flex items-center justify-center mb-6 border border-zinc-800">
          <Icons.Lock />
        </div>
        <h2 className="text-3xl font-bold text-white mb-2">{t.locked}</h2>
        <p className="text-zinc-400 mb-8 max-w-md">Upgrade to Pro to access Menu Magic AI image generation and editing.</p>
        <button onClick={() => setView(View.SUBSCRIPTION)} className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg transition-all">
          {t.upgrade_cta}
        </button>
      </div>
    );
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreviewUrl(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAction = async () => {
    if (!prompt) return;
    if (mode === 'edit' && !selectedFile) return;

    setLoading(true);
    setResultImage(null);

    try {
      let base64Image: string | undefined = undefined;
      
      if (mode === 'edit' && selectedFile) {
        // Convert file to base64 string without header
        base64Image = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64 = (reader.result as string).split(',')[1];
                resolve(base64);
            };
            reader.readAsDataURL(selectedFile);
        });
      }

      const imageUrl = await generateOrEditImage(prompt, base64Image);
      setResultImage(imageUrl);
      
      addActivity({
        itemName: `Image: ${prompt.substring(0, 20)}...`,
        activityType: 'IMAGE',
        status: 'Generated',
        details: { mode, prompt }
      });

    } catch (error) {
      alert("Failed to generate image. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-white mb-6">Menu Magic (Beta)</h2>
      
      <div className="flex space-x-4 mb-6">
        <button onClick={() => {setMode('generate'); setResultImage(null);}} className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium ${mode === 'generate' ? 'bg-purple-600 text-white' : 'bg-zinc-800 text-zinc-400'}`}>
          <Icons.Sparkles /> <span>Generate</span>
        </button>
        <button onClick={() => {setMode('edit'); setResultImage(null);}} className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium ${mode === 'edit' ? 'bg-purple-600 text-white' : 'bg-zinc-800 text-zinc-400'}`}>
          <Icons.Photo /> <span>Edit</span>
        </button>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl mb-8">
        {mode === 'edit' && (
          <div className="mb-6">
            <label className="block w-full cursor-pointer bg-zinc-950 border-2 border-dashed border-zinc-800 hover:border-purple-500 rounded-xl p-8 text-center transition-colors">
              <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
              {previewUrl ? (
                <img src={previewUrl} alt="Preview" className="h-48 mx-auto object-cover rounded-lg" />
              ) : (
                <div className="text-zinc-500">
                  <Icons.Photo />
                  <span className="mt-2 block">Click to upload food photo</span>
                </div>
              )}
            </label>
          </div>
        )}

        <div className="space-y-4">
          <label className="block text-sm text-zinc-400">
            {mode === 'generate' ? "Describe the dish you want to create" : "Describe how to edit the image"}
          </label>
          <textarea 
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none h-24 resize-none"
            placeholder={mode === 'generate' ? "A juicy wagyu burger with melted cheese and golden fries..." : "Add steam to the food, make it look hotter..."}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <button 
            onClick={handleAction}
            disabled={loading || !prompt || (mode === 'edit' && !selectedFile)}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-3 rounded-xl disabled:opacity-50 hover:shadow-lg hover:shadow-purple-900/20 transition-all"
          >
            {loading ? "Magic in progress..." : "Execute Magic"}
          </button>
        </div>
      </div>

      {resultImage && (
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl text-center animate-fade-in">
          <h3 className="text-white font-bold mb-4">Result</h3>
          <img src={resultImage} alt="Result" className="w-full max-w-lg mx-auto rounded-xl shadow-2xl mb-4" />
          <a href={resultImage} download="menu-magic-result.png" className="inline-block px-6 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-sm font-medium transition-colors">
            Download Image
          </a>
        </div>
      )}
    </div>
  );
};

const SubscriptionPage = () => {
  const { upgradePro, setView } = useStore();
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [plan, setPlan] = useState<'monthly'|'yearly'>('monthly');

  const handleCheckout = () => {
    setProcessing(true);
    // Fake 8s timer as requested
    setTimeout(() => {
      setProcessing(false);
      setSuccess(true);
      setTimeout(() => {
         upgradePro();
         setView(View.DASHBOARD);
      }, 2000);
    }, 8000);
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 p-6">
        <div className="text-center">
           <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6 text-green-500">
             <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
           </div>
           <h2 className="text-3xl font-bold text-white mb-2">Payment Successful!</h2>
           <p className="text-zinc-400">Welcome to ProfitKu AI PRO.</p>
        </div>
      </div>
    );
  }

  if (processing) {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 p-6">
            <div className="w-full max-w-md bg-white p-8 rounded-xl text-center">
                <h3 className="text-gray-900 font-bold text-xl mb-4">Simulating QRIS Payment...</h3>
                <div className="w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                    <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=SimulatedPayment" alt="QR" className="opacity-50" />
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-300">
                  <div className="bg-blue-600 h-2.5 rounded-full w-full animate-[width_8s_ease-in-out]"></div>
                </div>
                <p className="text-xs text-gray-500 mt-4">Do not close this window</p>
            </div>
        </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-950 p-6 flex items-center justify-center relative overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
            <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-blue-900/20 blur-[100px]"></div>
            <div className="absolute top-[40%] -right-[10%] w-[50%] h-[50%] rounded-full bg-purple-900/20 blur-[100px]"></div>
        </div>

        <div className="relative z-10 w-full max-w-4xl">
            <div className="text-center mb-12">
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-4"><span className="text-blue-500">Upgrade</span> Your Kitchen</h1>
                <p className="text-zinc-400 text-lg">Unlock AI Menu Magic, detailed analysis, and unlimited storage.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Monthly */}
                <div 
                    onClick={() => setPlan('monthly')}
                    className={`relative p-8 rounded-3xl border-2 transition-all cursor-pointer ${plan === 'monthly' ? 'bg-zinc-900 border-blue-500 shadow-xl shadow-blue-900/20' : 'bg-zinc-950 border-zinc-800 opacity-60 hover:opacity-100'}`}
                >
                    <h3 className="text-xl font-bold text-white mb-2">Monthly Starter</h3>
                    <div className="flex items-baseline mb-6">
                        <span className="text-3xl font-bold text-white">Rp 5.000</span>
                        <span className="text-zinc-500 ml-2">/ month</span>
                    </div>
                    <ul className="space-y-3 text-zinc-300 mb-8">
                        <li className="flex items-center"><Icons.Sparkles /><span className="ml-2">Basic AI Analysis</span></li>
                        <li className="flex items-center"><Icons.Sparkles /><span className="ml-2">Menu Magic Access</span></li>
                    </ul>
                </div>

                {/* Yearly */}
                <div 
                    onClick={() => setPlan('yearly')}
                    className={`relative p-8 rounded-3xl border-2 transition-all cursor-pointer ${plan === 'yearly' ? 'bg-zinc-900 border-purple-500 shadow-xl shadow-purple-900/20' : 'bg-zinc-950 border-zinc-800 opacity-60 hover:opacity-100'}`}
                >
                    <div className="absolute top-0 right-0 bg-purple-600 text-white text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-xl">BEST VALUE</div>
                    <h3 className="text-xl font-bold text-white mb-2">Yearly Pro</h3>
                    <div className="flex items-baseline mb-6">
                        <span className="text-3xl font-bold text-white">Rp 50.000</span>
                        <span className="text-zinc-500 ml-2">/ year</span>
                    </div>
                    <ul className="space-y-3 text-zinc-300 mb-8">
                        <li className="flex items-center text-purple-400"><Icons.Sparkles /><span className="ml-2">Save 17%</span></li>
                        <li className="flex items-center"><Icons.Sparkles /><span className="ml-2">All Monthly Features</span></li>
                        <li className="flex items-center"><Icons.Sparkles /><span className="ml-2">Priority Support</span></li>
                    </ul>
                </div>
            </div>

            <div className="mt-12 text-center">
                <button 
                    onClick={handleCheckout}
                    className="px-12 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-lg font-bold rounded-full shadow-lg shadow-purple-900/40 hover:scale-105 transition-transform"
                >
                    Upgrade Now - Rp {plan === 'monthly' ? '5.000' : '50.000'}
                </button>
                <button onClick={() => setView(View.DASHBOARD)} className="block mx-auto mt-4 text-zinc-500 hover:text-white">Cancel</button>
            </div>
        </div>
    </div>
  );
};

const BEPPage = () => {
    const { addActivity } = useStore();
    const [fixedCost, setFixedCost] = useState(0);
    const [variableCost, setVariableCost] = useState(0);
    const [price, setPrice] = useState(0);
    const [bepUnit, setBepUnit] = useState(0);
    const [bepRupiah, setBepRupiah] = useState(0);
  
    const calculateBEP = () => {
      if (price - variableCost <= 0) return;
      const units = fixedCost / (price - variableCost);
      const rupiah = units * price;
      setBepUnit(Math.ceil(units));
      setBepRupiah(rupiah);
      addActivity({
          itemName: "BEP Analysis",
          activityType: "HPP", // Using HPP type loosely for financial calc
          status: "Calculated",
          details: { fixedCost, variableCost, price, bepUnit: units, bepRupiah: rupiah }
      });
    };
  
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold text-white mb-6">BEP Analysis</h2>
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-4">
          <div>
              <label className="block text-sm text-zinc-400 mb-1">Total Fixed Cost / Month (Rp)</label>
              <input type="number" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" value={fixedCost} onChange={(e) => setFixedCost(Number(e.target.value))} />
          </div>
          <div>
              <label className="block text-sm text-zinc-400 mb-1">Variable Cost per Unit (Rp)</label>
              <input type="number" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" value={variableCost} onChange={(e) => setVariableCost(Number(e.target.value))} />
          </div>
          <div>
              <label className="block text-sm text-zinc-400 mb-1">Selling Price per Unit (Rp)</label>
              <input type="number" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white" value={price} onChange={(e) => setPrice(Number(e.target.value))} />
          </div>
  
          <button onClick={calculateBEP} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl mt-4">Calculate Break Even</button>
  
          {bepUnit > 0 && (
             <div className="grid grid-cols-2 gap-4 mt-6">
                 <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl text-center">
                     <p className="text-zinc-500 text-xs">BEP (Units)</p>
                     <p className="text-xl font-bold text-white">{bepUnit} <span className="text-xs font-normal">portions</span></p>
                 </div>
                 <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl text-center">
                     <p className="text-zinc-500 text-xs">BEP (Revenue)</p>
                     <p className="text-xl font-bold text-green-500">Rp {bepRupiah.toLocaleString()}</p>
                 </div>
             </div>
          )}
        </div>
      </div>
    );
  };

// --- Main App Layout ---

function App() {
  const { currentView, isSidebarOpen, toggleSidebar, checkSession } = useStore();

  useEffect(() => {
     checkSession();
  }, []);

  // Auth Guard
  if (currentView === View.AUTH) {
    return <LoginPage />;
  }

  const renderView = () => {
    switch (currentView) {
      case View.DASHBOARD: return <Dashboard />;
      case View.HPP: return <HPPPage />;
      case View.PRICING: return <PricingPage />;
      case View.BEP: return <BEPPage />;
      case View.CHEF: return <ChefPage />;
      case View.MENU_MAGIC: return <MenuMagicPage />;
      case View.SUBSCRIPTION: return <SubscriptionPage />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100 font-sans overflow-hidden">
      <Sidebar />
      <div className={`flex-1 flex flex-col transition-all duration-300 md:ml-64`}>
         {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 bg-zinc-950 border-b border-zinc-800 z-10">
           <h1 className="font-bold text-lg">ProfitKu AI</h1>
           <button onClick={toggleSidebar} className="text-zinc-400">
             <Icons.Menu />
           </button>
        </header>
        <main className="flex-1 overflow-y-auto p-0 md:p-4">
           {renderView()}
        </main>
      </div>
    </div>
  );
}

export default App;