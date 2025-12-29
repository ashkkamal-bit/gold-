
import React, { useState, useEffect, useCallback } from 'react';
import { fetchMarketPrices } from './services/geminiService';
import { MarketState } from './types';
import PriceCard from './components/PriceCard';
import HistoryChart from './components/HistoryChart';

const App: React.FC = () => {
  const [state, setState] = useState<MarketState>({
    usd: null,
    gold18k: null,
    coin: null,
    lastFetchTime: null,
    sources: [],
    history: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nextUpdate, setNextUpdate] = useState(300);

  const updatePrices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, sources } = await fetchMarketPrices();
      const now = new Date();
      const timeStr = now.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });

      setState(prev => ({
        usd: { label: 'دلار (بازار آزاد)', price: data.usd.price, change: data.usd.change, lastUpdate: timeStr, unit: 'تومان' },
        gold18k: { label: 'طلای ۱۸ عیار', price: data.gold18k.price, change: data.gold18k.change, lastUpdate: timeStr, unit: 'تومان/گرم' },
        coin: { label: 'سکه امامی', price: data.coin.price, change: data.coin.change, lastUpdate: timeStr, unit: 'تومان' },
        lastFetchTime: Date.now(),
        sources: sources,
        history: [...prev.history, { 
          time: timeStr, 
          usd: parseInt(data.usd.price.replace(/,/g, '')), 
          gold: parseInt(data.gold18k.price.replace(/,/g, '')) 
        }].slice(-15)
      }));
      setNextUpdate(300);
    } catch (err: any) {
      console.error("Update failed", err);
      setError("بروز خطا در دریافت اطلاعات. اتصال اینترنت خود را چک کنید.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    updatePrices();
    const interval = setInterval(() => {
      setNextUpdate(prev => {
        if (prev <= 1) {
          updatePrices();
          return 300;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [updatePrices]);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header Styled for Standalone App */}
      <div className="bg-slate-900 text-white p-6 pt-8 rounded-b-[3rem] shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
        
        <div className="flex justify-between items-center mb-6 relative z-10">
          <div>
            <h1 className="text-2xl font-black tracking-tight">پیشخوان نرخ</h1>
            <p className="text-slate-400 text-[10px] mt-1">بروزرسانی مستقیم از شبکه TGJU</p>
          </div>
          <div className="flex items-center gap-2">
            {loading && <div className="w-2 h-2 bg-yellow-400 rounded-full animate-ping"></div>}
            <button 
              onClick={() => updatePrices()}
              disabled={loading}
              className="bg-white/10 hover:bg-white/20 p-3 rounded-2xl backdrop-blur-xl transition-all active:scale-90"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <main className="flex-1 px-5 -mt-8 pb-32 relative z-20">
        {error && (
          <div className="bg-red-500 text-white p-4 rounded-3xl mb-6 flex justify-between items-center shadow-lg shadow-red-200/50 animate-bounce">
            <span className="text-xs font-bold">{error}</span>
            <button onClick={() => updatePrices()} className="bg-white/20 px-4 py-1.5 rounded-2xl text-[10px] font-black uppercase">تلاش مجدد</button>
          </div>
        )}

        <div className="space-y-4">
          <PriceCard data={state.usd} loading={loading} icon={<span className="text-2xl font-black">$</span>} />
          <PriceCard data={state.gold18k} loading={loading} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" viewBox="0 0 24 24" fill="currentColor"><path d="M21 7L12 3 3 7l9 4 9-4zM3 17l9 4 9-4v-6l-9 4-9-4v6z"/></svg>} />
          <PriceCard data={state.coin} loading={loading} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/></svg>} />
        </div>

        {state.history.length > 0 && <HistoryChart data={state.history} />}

        {/* Instructions for Independence */}
        <div className="mt-8 bg-white border border-slate-100 rounded-[2.5rem] p-6 shadow-sm">
          <h4 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
            <div className="w-1.5 h-6 bg-blue-500 rounded-full"></div>
            استفاده به عنوان اپلیکیشن مستقل
          </h4>
          <ul className="space-y-3 text-[11px] text-slate-500 leading-relaxed">
            <li className="flex gap-2">
              <span className="bg-slate-100 w-5 h-5 flex items-center justify-center rounded-full shrink-0 text-slate-800">۱</span>
              این صفحه را در مرورگر کروم (اندروید) یا سافاری (آیفون) باز کنید.
            </li>
            <li className="flex gap-2">
              <span className="bg-slate-100 w-5 h-5 flex items-center justify-center rounded-full shrink-0 text-slate-800">۲</span>
              گزینه <b>Add to Home Screen</b> را از منوی تنظیمات انتخاب کنید.
            </li>
            <li className="flex gap-2">
              <span className="bg-slate-100 w-5 h-5 flex items-center justify-center rounded-full shrink-0 text-slate-800">۳</span>
              حالا آیکون برنامه در منوی گوشی شما ظاهر شده و بدون نوار آدرس باز می‌شود.
            </li>
          </ul>
        </div>
      </main>

      {/* Floating Bottom Bar */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[90%] max-w-[400px]">
        <div className="bg-slate-900/90 backdrop-blur-2xl border border-white/10 px-6 py-4 rounded-[2rem] shadow-2xl flex justify-between items-center">
          <div className="flex flex-col">
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Next Refresh</span>
            <span className="text-xl font-mono font-black text-blue-400 tracking-tighter">
              {Math.floor(nextUpdate / 60)}:{(nextUpdate % 60).toString().padStart(2, '0')}
            </span>
          </div>
          <div className="h-8 w-[1px] bg-white/10"></div>
          <div className="text-left">
             <span className="text-[9px] text-slate-400 font-bold block uppercase">Status</span>
             <span className="text-[11px] text-green-400 font-bold">Online & Live</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
