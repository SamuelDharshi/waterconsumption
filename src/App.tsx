import React, { useState, useEffect, useMemo } from 'react';
import { 
  Droplets, 
  Activity, 
  AlertTriangle, 
  Plus, 
  Trash2, 
  Check, 
  BarChart3, 
  PieChart as PieChartIcon, 
  Info, 
  Menu, 
  X,
  ArrowRight,
  Clock,
  Calendar,
  LayoutDashboard,
  Waves,
  Zap,
  TrendingUp,
  Target
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  PieChart, 
  Cell, 
  Pie,
  Legend
} from 'recharts';

// --- Types ---

interface SupplyLog {
  id: string;
  date: string;
  liters: number;
  source: 'Municipal' | 'Borewell' | 'Rainwater Harvesting' | 'Tanker Delivery';
}

interface UsageLog {
  id: string;
  activity: 'Shower' | 'Toilet Flush' | 'Kitchen Sink' | 'Washing Machine' | 'Dishwasher' | 'Garden/Irrigation' | 'Other';
  liters: number;
  time: string;
  date: string;
  notes?: string;
}

interface Alert {
  id: string;
  type: 'Leak' | 'Spike' | 'Overnight';
  message: string;
  timestamp: string;
  isResolved: boolean;
}

interface WaterTip {
  id: string;
  category: 'Bathroom' | 'Kitchen' | 'Garden' | 'General';
  title: string;
  description: string;
  estimatedSavingLiters: number;
  isApplied: boolean;
}

// --- Mock Data ---

const INITIAL_SUPPLY: SupplyLog[] = [
  { id: 's1', date: new Date().toISOString().split('T')[0], liters: 380, source: 'Municipal' },
  { id: 's2', date: new Date(Date.now() - 86400000).toISOString().split('T')[0], liters: 400, source: 'Borewell' },
  { id: 's3', date: new Date(Date.now() - 172800000).toISOString().split('T')[0], liters: 350, source: 'Municipal' },
  { id: 's4', date: new Date(Date.now() - 259200000).toISOString().split('T')[0], liters: 420, source: 'Tanker Delivery' },
  { id: 's5', date: new Date(Date.now() - 345600000).toISOString().split('T')[0], liters: 300, source: 'Municipal' },
  { id: 's6', date: new Date(Date.now() - 432000000).toISOString().split('T')[0], liters: 380, source: 'Borewell' },
  { id: 's7', date: new Date(Date.now() - 518400000).toISOString().split('T')[0], liters: 390, source: 'Rainwater Harvesting' },
];

const INITIAL_USAGE: UsageLog[] = [
  { id: 'u1', activity: 'Shower', liters: 45, time: '08:30', date: new Date().toISOString().split('T')[0] },
  { id: 'u2', activity: 'Toilet Flush', liters: 12, time: '09:15', date: new Date().toISOString().split('T')[0] },
  { id: 'u3', activity: 'Kitchen Sink', liters: 15, time: '10:00', date: new Date().toISOString().split('T')[0] },
  { id: 'u4', activity: 'Washing Machine', liters: 60, time: '11:00', date: new Date().toISOString().split('T')[0] },
  { id: 'u5', activity: 'Shower', liters: 50, time: '08:00', date: new Date(Date.now() - 86400000).toISOString().split('T')[0] },
  { id: 'u6', activity: 'Garden/Irrigation', liters: 100, time: '18:00', date: new Date(Date.now() - 86400000).toISOString().split('T')[0] },
  { id: 'u7', activity: 'Toilet Flush', liters: 12, time: '07:30', date: new Date(Date.now() - 172800000).toISOString().split('T')[0] },
  { id: 'u8', activity: 'Dishwasher', liters: 25, time: '20:30', date: new Date(Date.now() - 172800000).toISOString().split('T')[0] },
  { id: 'u9', activity: 'Other', liters: 160, time: '14:00', date: new Date(Date.now() - 259200000).toISOString().split('T')[0], notes: 'Pool refill' },
  { id: 'u10', activity: 'Shower', liters: 40, time: '03:30', date: new Date(Date.now() - 345600000).toISOString().split('T')[0] },
];

const INITIAL_ALERTS: Alert[] = [
  { id: 'a1', type: 'Leak', message: 'High unaccounted water: 95 liters may be leaking somewhere in your pipes.', timestamp: new Date().toISOString(), isResolved: false },
  { id: 'a2', type: 'Spike', message: 'Unusual spike detected: Other logged at 160L — please verify.', timestamp: new Date(Date.now() - 259200000).toISOString(), isResolved: true },
  { id: 'a3', type: 'Overnight', message: 'Overnight usage detected at 03:30: 40L — possible leak or running fixture.', timestamp: new Date(Date.now() - 345600000).toISOString(), isResolved: true },
];

const INITIAL_TIPS: WaterTip[] = [
  { id: 't1', category: 'Bathroom', title: 'Shorter Showers', description: 'Reduce shower time by 2 minutes to save significant water.', estimatedSavingLiters: 20, isApplied: false },
  { id: 't2', category: 'Bathroom', title: 'Dual Flush', description: 'Install a dual flush converter to use less water for liquid waste.', estimatedSavingLiters: 15, isApplied: false },
  { id: 't3', category: 'Kitchen', title: 'Full Loads Only', description: 'Only run the dishwasher when it is completely full.', estimatedSavingLiters: 10, isApplied: false },
  { id: 't4', category: 'Kitchen', title: 'Wash in Basin', description: 'Wash vegetables in a bowl of water rather than under a running tap.', estimatedSavingLiters: 8, isApplied: false },
  { id: 't5', category: 'Garden', title: 'Early Watering', description: 'Water plants early in the morning to reduce evaporation.', estimatedSavingLiters: 25, isApplied: false },
  { id: 't6', category: 'Garden', title: 'Mulching', description: 'Add mulch to garden beds to retain soil moisture.', estimatedSavingLiters: 12, isApplied: false },
  { id: 't7', category: 'General', title: 'Fix Leaks', description: 'A dripping tap can waste over 5,000 liters a year. Fix them fast!', estimatedSavingLiters: 30, isApplied: false },
  { id: 't8', category: 'General', title: 'Pressure Regulator', description: 'Install a pressure regulator to maintain optimal flow rates.', estimatedSavingLiters: 18, isApplied: false },
  { id: 't9', category: 'Bathroom', title: 'Tap Aerators', description: 'Install aerators on bathroom taps to reduce flow without losing pressure.', estimatedSavingLiters: 5, isApplied: false },
  { id: 't10', category: 'Kitchen', title: 'Defrost in Fridge', description: 'Defrost food in the fridge overnight instead of under running water.', estimatedSavingLiters: 12, isApplied: false },
  { id: 't11', category: 'Garden', title: 'Rain Barrel', description: 'Collect rainwater for gardening tasks.', estimatedSavingLiters: 40, isApplied: false },
  { id: 't12', category: 'General', title: 'Insulate Pipes', description: 'Insulate hot water pipes to get hot water faster and waste less.', estimatedSavingLiters: 6, isApplied: false },
];

// --- Styles ---

const NEO_BORDER = "border-4 border-black";
const NEO_SHADOW = "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]";
const NEO_BUTTON = `bg-white ${NEO_BORDER} ${NEO_SHADOW} font-bold px-4 py-2 transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none uppercase tracking-wider`;
const NEO_CARD = `bg-white ${NEO_BORDER} ${NEO_SHADOW} p-6`;
const NEO_INPUT = `bg-white ${NEO_BORDER} p-3 font-mono outline-none focus:bg-[#FFE500] transition-colors`;

// --- Components ---

export default function App() {
  const [user, setUser] = useState<'admin' | 'user' | null>(null);
  const [activeTab, setActiveTab] = useState<'Dashboard' | 'Supply' | 'Usage' | 'Alerts' | 'Reports' | 'Tips'>('Dashboard');
  const [supplyLogs, setSupplyLogs] = useState<SupplyLog[]>(INITIAL_SUPPLY);
  const [usageLogs, setUsageLogs] = useState<UsageLog[]>(INITIAL_USAGE);
  const [alerts, setAlerts] = useState<Alert[]>(INITIAL_ALERTS);
  const [tips, setTips] = useState<WaterTip[]>(INITIAL_TIPS);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [reportTab, setReportTab] = useState<'Weekly' | 'Monthly' | 'By Source'>('Weekly');

  // Inject Google Fonts
  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;700&family=Space+Mono:wght@400;700&display=swap');
      body {
        font-family: 'Space Grotesk', sans-serif;
        background-color: #FFFBF0;
      }
      .font-mono {
        font-family: 'Space Mono', monospace;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // --- Calculations ---

  const todayStr = new Date().toISOString().split('T')[0];

  const todaySupply = useMemo(() => {
    return supplyLogs
      .filter(log => log.date === todayStr)
      .reduce((sum, log) => sum + log.liters, 0);
  }, [supplyLogs, todayStr]);

  const todayConsumed = useMemo(() => {
    return usageLogs
      .filter(log => log.date === todayStr)
      .reduce((sum, log) => sum + log.liters, 0);
  }, [usageLogs, todayStr]);

  const unaccounted = todaySupply - todayConsumed;
  const dailyGoal = 300;

  // --- Alerts Engine ---

  useEffect(() => {
    const activeAlerts = alerts.filter(a => !a.isResolved);
    const newAlerts: Alert[] = [];

    // Rule A: Unaccounted Volume
    if (unaccounted > 80) {
      const msg = `High unaccounted water: ${unaccounted} liters may be leaking somewhere in your pipes.`;
      if (!activeAlerts.some(a => a.message === msg)) {
        newAlerts.push({
          id: `leak-${Date.now()}`,
          type: 'Leak',
          message: msg,
          timestamp: new Date().toISOString(),
          isResolved: false
        });
      }
    }

    // Rule B: Spike Alert
    usageLogs.forEach(log => {
      if (log.date === todayStr && log.liters > 150) {
        const msg = `Unusual spike detected: ${log.activity} logged at ${log.liters}L — please verify.`;
        if (!activeAlerts.some(a => a.message === msg)) {
          newAlerts.push({
            id: `spike-${log.id}`,
            type: 'Spike',
            message: msg,
            timestamp: new Date().toISOString(),
            isResolved: false
          });
        }
      }
    });

    // Rule C: Overnight Usage
    usageLogs.forEach(log => {
      if (log.date === todayStr) {
        const hour = parseInt(log.time.split(':')[0]);
        if (hour >= 1 && hour <= 5 && log.liters > 30) {
          const msg = `Overnight usage detected at ${log.time}: ${log.liters}L — possible leak or running fixture.`;
          if (!activeAlerts.some(a => a.message === msg)) {
            newAlerts.push({
              id: `overnight-${log.id}`,
              type: 'Overnight',
              message: msg,
              timestamp: new Date().toISOString(),
              isResolved: false
            });
          }
        }
      }
    });

    if (newAlerts.length > 0) {
      setAlerts(prev => [...newAlerts, ...prev]);
    }
  }, [unaccounted, usageLogs, todayStr]);

  // --- Handlers ---

  const addSupply = (liters: number, source: SupplyLog['source'], date: string) => {
    const newLog: SupplyLog = {
      id: `s-${Date.now()}`,
      date,
      liters,
      source
    };
    setSupplyLogs(prev => [newLog, ...prev]);
  };

  const addUsage = (activity: UsageLog['activity'], liters: number, time: string, notes?: string) => {
    const newLog: UsageLog = {
      id: `u-${Date.now()}`,
      activity,
      liters,
      time,
      date: todayStr,
      notes
    };
    setUsageLogs(prev => [newLog, ...prev]);
  };

  const deleteUsage = (id: string) => {
    setUsageLogs(prev => prev.filter(l => l.id !== id));
  };

  const resolveAlert = (id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, isResolved: true } : a));
  };

  const toggleTip = (id: string) => {
    setTips(prev => prev.map(t => t.id === id ? { ...t, isApplied: !t.isApplied } : t));
  };

  // --- Views ---

  const NavItem = ({ name, icon: Icon }: { name: typeof activeTab, icon: any }) => (
    <button
      onClick={() => {
        setActiveTab(name);
        setIsMobileMenuOpen(false);
      }}
      className={`flex items-center gap-3 w-full p-4 font-bold uppercase tracking-widest transition-all border-b-4 border-black ${activeTab === name ? 'bg-[#FFE500]' : 'bg-white hover:bg-[#FFE500]/50'}`}
    >
      <Icon size={20} />
      <span>{name}</span>
    </button>
  );

  const StatCard = ({ title, value, unit, color, icon: Icon, warning }: any) => (
    <div className={`${NEO_CARD} border-l-[12px] flex flex-col h-full`} style={{ borderLeftColor: color }}>
      <div className="flex justify-between items-start mb-2">
        <span className="font-bold uppercase text-[10px] tracking-tighter opacity-70">{title}</span>
        <Icon size={18} className={warning ? 'text-[#FF3B3B]' : ''} />
      </div>
      <div className="flex items-baseline gap-1 mt-auto">
        <span className="text-3xl font-mono font-bold">{value}</span>
        <span className="text-sm font-bold uppercase">{unit}</span>
      </div>
      {warning && (
        <div className="mt-2 flex items-center gap-1 text-[#FF3B3B] font-bold text-[10px] uppercase">
          <AlertTriangle size={12} />
          <span>Leak Warning</span>
        </div>
      )}
    </div>
  );

  const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleLogin = (e: React.FormEvent) => {
      e.preventDefault();
      if (username === 'admin' && password === 'admin123') {
        setUser('admin');
        setError('');
      } else if (username === 'user' && password === 'user123') {
        setUser('user');
        setError('');
      } else {
        setError('Invalid credentials. Try admin/admin123 or user/user123');
      }
    };

    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#FFFBF0]">
        <div className={`${NEO_CARD} w-full max-w-md space-y-8`}>
          <div className="text-center">
            <div className="inline-block bg-black p-3 mb-4">
              <Droplets className="text-[#00C2FF]" size={40} />
            </div>
            <h1 className="text-4xl font-bold tracking-tighter uppercase italic">AquaTrack</h1>
            <p className="text-xs font-mono font-bold uppercase opacity-60">Login to your dashboard</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="font-bold uppercase text-xs">Username</label>
              <input 
                type="text" 
                value={username} 
                onChange={e => setUsername(e.target.value)}
                className={`${NEO_INPUT} w-full`} 
                placeholder="admin or user"
              />
            </div>
            <div className="space-y-2">
              <label className="font-bold uppercase text-xs">Password</label>
              <input 
                type="password" 
                value={password} 
                onChange={e => setPassword(e.target.value)}
                className={`${NEO_INPUT} w-full`} 
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="bg-[#FF3B3B] text-white p-3 border-2 border-black font-bold text-xs uppercase">
                {error}
              </div>
            )}

            <button type="submit" className={`${NEO_BUTTON} w-full bg-[#FFE500]`}>
              Sign In
            </button>
          </form>

          <div className="pt-4 border-t-4 border-black text-[10px] font-mono font-bold uppercase opacity-60 text-center">
            Demo: admin/admin123 • user/user123
          </div>
        </div>
      </div>
    );
  };

  const Dashboard = () => {
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
    const tipOfDay = tips[dayOfYear % tips.length];

    return (
      <div className="space-y-8">
        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {user === 'admin' && (
            <>
              <StatCard title="Today's Supply" value={todaySupply} unit="L" color="#00C2FF" icon={Waves} />
              <StatCard title="Total Consumed" value={todayConsumed} unit="L" color="#FFE500" icon={Droplets} />
              <StatCard title="Unaccounted" value={unaccounted} unit="L" color={unaccounted > 80 ? "#FF3B3B" : "#00E57A"} icon={AlertTriangle} warning={unaccounted > 80} />
            </>
          )}
          {user === 'user' && (
            <>
              <StatCard title="Today's Usage" value={todayConsumed} unit="L" color="#FFE500" icon={Droplets} />
              <StatCard title="Usage Status" value={todayConsumed > dailyGoal ? 'Over' : 'Under'} unit="" color={todayConsumed > dailyGoal ? "#FF3B3B" : "#00E57A"} icon={Activity} />
            </>
          )}
          <StatCard title="Daily Goal" value={dailyGoal} unit="L" color={todayConsumed > dailyGoal ? "#FF3B3B" : "#00E57A"} icon={Target} />
        </div>

        {/* Alerts Section (Active) */}
        {alerts.filter(a => !a.isResolved).length > 0 && (
          <section className="space-y-4">
            <h2 className="text-2xl font-bold uppercase italic flex items-center gap-2">
              <AlertTriangle className="text-[#FF3B3B]" />
              Leak Alerts
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {alerts.filter(a => !a.isResolved).map(alert => (
                <div key={alert.id} className={`${NEO_CARD} bg-[#FF3B3B] text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4`}>
                  <div className="flex gap-4 items-start">
                    <div className="bg-white text-black px-2 py-1 text-[10px] font-bold uppercase border-2 border-black rounded-full h-fit">
                      {alert.type}
                    </div>
                    <div>
                      <p className="font-bold leading-tight">{alert.message}</p>
                      <span className="text-xs opacity-80 font-mono">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                    </div>
                  </div>
                  {user === 'admin' && (
                    <button 
                      onClick={() => resolveAlert(alert.id)}
                      className="bg-white text-black border-2 border-black px-4 py-2 font-bold uppercase text-xs active:translate-x-[1px] active:translate-y-[1px] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:shadow-none"
                    >
                      Mark Resolved ✓
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Tip of the Day */}
        <section className={`${NEO_CARD} bg-[#FFE500] relative overflow-hidden`}>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <Zap size={20} />
              <h2 className="text-xl font-bold uppercase italic">Tip of the Day</h2>
            </div>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h3 className="text-lg font-bold">{tipOfDay.title}</h3>
                <p className="text-sm opacity-80 max-w-xl">{tipOfDay.description}</p>
              </div>
              <div className="bg-white border-2 border-black px-4 py-2">
                <span className="font-mono font-bold text-xl">Saves ~{tipOfDay.estimatedSavingLiters}L/day</span>
              </div>
            </div>
          </div>
          <Droplets className="absolute -right-8 -bottom-8 opacity-10 rotate-12" size={200} />
        </section>

        {/* Quick Links / Recent */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {user === 'admin' && (
            <div className={NEO_CARD}>
              <h2 className="text-xl font-bold uppercase mb-4 border-b-4 border-black pb-2">Recent Supply</h2>
              <div className="space-y-3">
                {supplyLogs.slice(0, 3).map(log => (
                  <div key={log.id} className="flex justify-between items-center p-3 border-2 border-black bg-[#FFFBF0]">
                    <div>
                      <p className="font-bold text-sm">{log.source}</p>
                      <span className="text-[10px] font-mono opacity-60">{log.date}</span>
                    </div>
                    <span className="font-mono font-bold text-lg">{log.liters}L</span>
                  </div>
                ))}
                <button onClick={() => setActiveTab('Supply')} className="w-full text-center font-bold text-xs uppercase underline mt-2">View All Supply Logs</button>
              </div>
            </div>
          )}
          <div className={`${NEO_CARD} ${user !== 'admin' ? 'lg:col-span-2' : ''}`}>
            <h2 className="text-xl font-bold uppercase mb-4 border-b-4 border-black pb-2">Recent Usage</h2>
            <div className="space-y-3">
              {usageLogs.slice(0, 3).map(log => (
                <div key={log.id} className="flex justify-between items-center p-3 border-2 border-black bg-[#FFFBF0]">
                  <div>
                    <p className="font-bold text-sm">{log.activity}</p>
                    <span className="text-[10px] font-mono opacity-60">{log.time} • {log.date}</span>
                  </div>
                  <span className="font-mono font-bold text-lg">{log.liters}L</span>
                </div>
              ))}
              <button onClick={() => setActiveTab('Usage')} className="w-full text-center font-bold text-xs uppercase underline mt-2">View All Usage Logs</button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const SupplyView = () => {
    const [liters, setLiters] = useState('');
    const [source, setSource] = useState<SupplyLog['source']>('Municipal');
    const [date, setDate] = useState(todayStr);

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!liters) return;
      addSupply(parseFloat(liters), source, date);
      setLiters('');
    };

    return (
      <div className="space-y-8">
        <section className={NEO_CARD}>
          <h2 className="text-2xl font-bold uppercase italic mb-6">Log Incoming Supply</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            <div className="flex flex-col gap-2">
              <label className="font-bold uppercase text-xs">Date</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} className={NEO_INPUT} />
            </div>
            <div className="flex flex-col gap-2">
              <label className="font-bold uppercase text-xs">Liters Received</label>
              <input type="number" value={liters} onChange={e => setLiters(e.target.value)} placeholder="0" className={NEO_INPUT} />
            </div>
            <div className="flex flex-col gap-2">
              <label className="font-bold uppercase text-xs">Source</label>
              <select value={source} onChange={e => setSource(e.target.value as any)} className={NEO_INPUT}>
                <option>Municipal</option>
                <option>Borewell</option>
                <option>Rainwater Harvesting</option>
                <option>Tanker Delivery</option>
              </select>
            </div>
            <button type="submit" className={`${NEO_BUTTON} md:col-span-3 bg-[#00C2FF]`}>Add Supply Entry</button>
          </form>
        </section>

        <section className={NEO_CARD}>
          <h2 className="text-2xl font-bold uppercase italic mb-6">Today's Supply History</h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-black text-white">
                  <th className="p-3 text-left font-bold uppercase text-xs">Date</th>
                  <th className="p-3 text-left font-bold uppercase text-xs">Source</th>
                  <th className="p-3 text-right font-bold uppercase text-xs">Volume</th>
                </tr>
              </thead>
              <tbody>
                {supplyLogs.filter(l => l.date === todayStr).map(log => (
                  <tr key={log.id} className="border-b-4 border-black">
                    <td className="p-3 font-mono text-sm">{log.date}</td>
                    <td className="p-3 font-bold">{log.source}</td>
                    <td className="p-3 text-right font-mono font-bold">{log.liters}L</td>
                  </tr>
                ))}
                {supplyLogs.filter(l => l.date === todayStr).length === 0 && (
                  <tr>
                    <td colSpan={3} className="p-8 text-center font-bold opacity-50 uppercase italic text-sm">No supply logs for today</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  };

  const UsageView = () => {
    const [liters, setLiters] = useState('');
    const [activity, setActivity] = useState<UsageLog['activity']>('Shower');
    const [time, setTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
    const [notes, setNotes] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!liters) return;
      addUsage(activity, parseFloat(liters), time, notes);
      setLiters('');
      setNotes('');
    };

    return (
      <div className="space-y-8">
        <section className={NEO_CARD}>
          <h2 className="text-2xl font-bold uppercase italic mb-6">Log Water Usage</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
            <div className="flex flex-col gap-2">
              <label className="font-bold uppercase text-xs">Activity</label>
              <select value={activity} onChange={e => setActivity(e.target.value as any)} className={NEO_INPUT}>
                <option>Shower</option>
                <option>Toilet Flush</option>
                <option>Kitchen Sink</option>
                <option>Washing Machine</option>
                <option>Dishwasher</option>
                <option>Garden/Irrigation</option>
                <option>Other</option>
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <label className="font-bold uppercase text-xs">Volume (L)</label>
              <input type="number" value={liters} onChange={e => setLiters(e.target.value)} placeholder="0" className={NEO_INPUT} />
            </div>
            <div className="flex flex-col gap-2">
              <label className="font-bold uppercase text-xs">Time</label>
              <input type="time" value={time} onChange={e => setTime(e.target.value)} className={NEO_INPUT} />
            </div>
            <div className="flex flex-col gap-2">
              <label className="font-bold uppercase text-xs">Notes</label>
              <input type="text" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional" className={NEO_INPUT} />
            </div>
            <button type="submit" className={`${NEO_BUTTON} lg:col-span-4 bg-[#FFE500]`}>Add Usage Entry</button>
          </form>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold uppercase italic">Today's Usage Logs</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {usageLogs.filter(l => l.date === todayStr).map(log => (
              <div key={log.id} className={NEO_CARD}>
                <div className="flex justify-between items-start mb-4">
                  <div className="bg-black text-white p-2">
                    <Droplets size={20} />
                  </div>
                  <button onClick={() => deleteUsage(log.id)} className="text-[#FF3B3B] hover:bg-[#FF3B3B]/10 p-1">
                    <Trash2 size={18} />
                  </button>
                </div>
                <h3 className="font-bold text-lg mb-1">{log.activity}</h3>
                <div className="flex items-center gap-2 text-xs font-mono opacity-60 mb-4">
                  <Clock size={12} />
                  <span>{log.time}</span>
                </div>
                {log.notes && <p className="text-xs italic mb-4 opacity-70">"{log.notes}"</p>}
                <div className="border-t-2 border-black pt-2 flex justify-end">
                  <span className="font-mono font-bold text-2xl">{log.liters}L</span>
                </div>
              </div>
            ))}
            {usageLogs.filter(l => l.date === todayStr).length === 0 && (
              <div className={`${NEO_CARD} col-span-full text-center py-12 opacity-50 uppercase italic font-bold text-sm`}>
                No usage recorded for today
              </div>
            )}
          </div>
        </section>
      </div>
    );
  };

  const AlertsView = () => (
    <div className="space-y-8">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold uppercase italic flex items-center gap-2">
          <AlertTriangle className="text-[#FF3B3B]" />
          Active Alerts
        </h2>
        <div className="grid grid-cols-1 gap-4">
          {alerts.filter(a => !a.isResolved).map(alert => (
            <div key={alert.id} className={`${NEO_CARD} bg-[#FF3B3B] text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4`}>
              <div className="flex gap-4 items-start">
                <div className="bg-white text-black px-2 py-1 text-[10px] font-bold uppercase border-2 border-black rounded-full h-fit">
                  {alert.type}
                </div>
                <div>
                  <p className="font-bold leading-tight">{alert.message}</p>
                  <span className="text-xs opacity-80 font-mono">{new Date(alert.timestamp).toLocaleString()}</span>
                </div>
              </div>
              <button 
                onClick={() => resolveAlert(alert.id)}
                className="bg-white text-black border-2 border-black px-4 py-2 font-bold uppercase text-xs active:translate-x-[1px] active:translate-y-[1px] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:shadow-none"
              >
                Mark Resolved ✓
              </button>
            </div>
          ))}
          {alerts.filter(a => !a.isResolved).length === 0 && (
            <div className={`${NEO_CARD} bg-[#00E57A] text-black text-center py-12 font-bold uppercase italic text-sm`}>
              No active alerts detected. System is healthy!
            </div>
          )}
        </div>
      </section>

      <section className="space-y-4 opacity-60">
        <h2 className="text-2xl font-bold uppercase italic">Resolved History</h2>
        <div className="grid grid-cols-1 gap-4">
          {alerts.filter(a => a.isResolved).map(alert => (
            <div key={alert.id} className={`${NEO_CARD} bg-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4`}>
              <div className="flex gap-4 items-start">
                <div className="bg-black text-white px-2 py-1 text-[10px] font-bold uppercase border-2 border-black rounded-full h-fit">
                  {alert.type}
                </div>
                <div>
                  <p className="font-bold leading-tight line-through">{alert.message}</p>
                  <span className="text-xs opacity-80 font-mono">{new Date(alert.timestamp).toLocaleString()}</span>
                </div>
              </div>
              <div className="bg-[#00E57A] border-2 border-black px-3 py-1 font-bold uppercase text-[10px]">
                Resolved
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  const ReportsView = () => {
    // Weekly Data Prep
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toISOString().split('T')[0];
    });

    const weeklyData = last7Days.map(date => {
      const supply = supplyLogs.filter(l => l.date === date).reduce((s, l) => s + l.liters, 0);
      const consumed = usageLogs.filter(l => l.date === date).reduce((s, l) => s + l.liters, 0);
      return {
        name: new Date(date).toLocaleDateString(undefined, { weekday: 'short' }),
        Supply: supply,
        Consumed: consumed
      };
    });

    // Monthly Data Prep (Mocking 30 days)
    const monthlyData = Array.from({ length: 30 }, (_, i) => {
      const base = 280 + Math.random() * 100;
      const spike = Math.random() > 0.9 ? 150 : 0;
      return {
        day: i + 1,
        liters: Math.round(base + spike)
      };
    });

    // Source Data Prep
    const sourceData = [
      { name: 'Municipal', value: 60, color: '#00C2FF' },
      { name: 'Borewell', value: 25, color: '#FFE500' },
      { name: 'Tanker', value: 10, color: '#FF6BFF' },
      { name: 'Rainwater', value: 5, color: '#00E57A' },
    ];

    return (
      <div className="space-y-8">
        <section className={NEO_CARD}>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
            <h2 className="text-2xl font-bold uppercase italic">Monitoring Reports</h2>
            <div className="flex gap-2 bg-black p-1">
              {(['Weekly', 'Monthly', 'By Source'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setReportTab(tab)}
                  className={`px-4 py-2 font-bold uppercase text-[10px] transition-all ${reportTab === tab ? 'bg-[#FFE500] text-black' : 'bg-black text-white hover:bg-white/20'}`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {reportTab === 'Weekly' ? (
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#000" />
                  <XAxis dataKey="name" stroke="#000" tick={{ fontStyle: 'bold' }} />
                  <YAxis stroke="#000" tick={{ fontStyle: 'bold' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#FFFBF0', border: '4px solid black', fontWeight: 'bold' }} />
                  <Legend wrapperStyle={{ paddingTop: '20px', fontWeight: 'bold' }} />
                  <Bar dataKey="Supply" fill="#00C2FF" stroke="#000" strokeWidth={2} />
                  <Bar dataKey="Consumed" fill="#FFE500" stroke="#000" strokeWidth={2} />
                </BarChart>
              ) : reportTab === 'Monthly' ? (
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#000" />
                  <XAxis dataKey="day" stroke="#000" tick={{ fontStyle: 'bold' }} />
                  <YAxis stroke="#000" tick={{ fontStyle: 'bold' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#FFFBF0', border: '4px solid black', fontWeight: 'bold' }} />
                  <Line type="monotone" dataKey="liters" stroke="#00C2FF" strokeWidth={4} dot={{ stroke: '#000', strokeWidth: 2, r: 4, fill: '#FFE500' }} />
                </LineChart>
              ) : (
                <PieChart>
                  <Pie
                    data={sourceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={140}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="#000"
                    strokeWidth={4}
                  >
                    {sourceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#FFFBF0', border: '4px solid black', fontWeight: 'bold' }} />
                  <Legend wrapperStyle={{ fontWeight: 'bold' }} />
                </PieChart>
              )}
            </ResponsiveContainer>
          </div>
        </section>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className={`${NEO_CARD} bg-white`}>
            <span className="text-[10px] font-bold uppercase opacity-60">Monthly Total</span>
            <p className="text-2xl font-mono font-bold">9,420L</p>
          </div>
          <div className={`${NEO_CARD} bg-white`}>
            <span className="text-[10px] font-bold uppercase opacity-60">Avg Daily</span>
            <p className="text-2xl font-mono font-bold">314L</p>
          </div>
          <div className={`${NEO_CARD} bg-white`}>
            <span className="text-[10px] font-bold uppercase opacity-60">Peak Day</span>
            <p className="text-2xl font-mono font-bold">510L</p>
          </div>
          <div className={`${NEO_CARD} bg-white`}>
            <span className="text-[10px] font-bold uppercase opacity-60">Most Used</span>
            <p className="text-2xl font-mono font-bold italic">Shower</p>
          </div>
        </div>
      </div>
    );
  };

  const TipsView = () => (
    <div className="space-y-8">
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {tips.map(tip => (
          <div key={tip.id} className={`${NEO_CARD} flex flex-col justify-between ${tip.isApplied ? 'opacity-50 grayscale' : ''}`}>
            <div>
              <div className="flex justify-between items-start mb-4">
                <span className={`px-3 py-1 rounded-full border-2 border-black text-[10px] font-bold uppercase ${
                  tip.category === 'Bathroom' ? 'bg-[#00C2FF]' :
                  tip.category === 'Kitchen' ? 'bg-[#FFE500]' :
                  tip.category === 'Garden' ? 'bg-[#00E57A]' : 'bg-[#FF6BFF]'
                }`}>
                  {tip.category}
                </span>
                {tip.isApplied && <Check className="text-[#00E57A]" size={20} />}
              </div>
              <h3 className={`text-xl font-bold mb-2 ${tip.isApplied ? 'line-through' : ''}`}>{tip.title}</h3>
              <p className="text-sm opacity-80 mb-6">{tip.description}</p>
            </div>
            <div className="space-y-4">
              <div className="font-mono font-bold text-[#00E57A] text-sm">
                Saves ~{tip.estimatedSavingLiters}L/day
              </div>
              <button 
                onClick={() => toggleTip(tip.id)}
                className={`w-full ${NEO_BUTTON} ${tip.isApplied ? 'bg-black text-white' : 'bg-[#FFE500]'}`}
              >
                {tip.isApplied ? 'Applied ✓' : 'Mark as Applied'}
              </button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );

  if (!user) return <Login />;

  return (
    <div className="min-h-screen bg-[#FFFBF0] text-black font-['Space_Grotesk'] selection:bg-[#FFE500]">
      {/* Sticky Navbar */}
      <nav className={`sticky top-0 z-50 bg-white border-b-4 border-black p-4 flex justify-between items-center`}>
        <div className="flex items-center gap-2">
          <div className="bg-black p-1">
            <Droplets className="text-[#00C2FF]" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tighter leading-none">AQUATRACK</h1>
            <p className="text-[10px] font-mono font-bold uppercase tracking-widest opacity-60">Smart Water Intelligence</p>
          </div>
        </div>
        
        {/* Desktop Nav Actions */}
        <div className="hidden lg:flex gap-4 items-center">
          <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase bg-black text-white px-3 py-1">
            <Calendar size={14} />
            <span>{new Date().toLocaleDateString(undefined, { dateStyle: 'full' })}</span>
          </div>
          <div className="flex items-center gap-2 font-bold uppercase text-[10px] bg-[#FFE500] border-2 border-black px-3 py-1">
            <Activity size={14} />
            <span>{user}</span>
          </div>
          <button 
            onClick={() => setUser(null)}
            className="font-bold uppercase text-[10px] border-2 border-black px-3 py-1 hover:bg-black hover:text-white transition-colors"
          >
            Logout
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <div className="flex items-center gap-2 lg:hidden">
          <button 
            onClick={() => setUser(null)}
            className="font-bold uppercase text-[10px] border-2 border-black px-2 py-1"
          >
            Logout
          </button>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="bg-black text-white p-2">
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      <div className="lg:grid lg:grid-cols-[240px_1fr] min-h-[calc(100vh-76px)]">
        {/* Sidebar (Desktop) */}
        <aside className="hidden lg:flex flex-col border-r-4 border-black bg-white">
          <NavItem name="Dashboard" icon={LayoutDashboard} />
          {user === 'admin' && <NavItem name="Supply" icon={Waves} />}
          <NavItem name="Usage" icon={Droplets} />
          <NavItem name="Alerts" icon={AlertTriangle} />
          {user === 'admin' && <NavItem name="Reports" icon={BarChart3} />}
          <NavItem name="Tips" icon={Info} />
          <div className="mt-auto p-6">
            <div className="bg-black text-white p-4 font-mono text-[10px] font-bold uppercase">
              Role: <span className="text-[#FFE500]">{user}</span>
              <br />
              Status: <span className="text-[#00E57A]">Online</span>
            </div>
          </div>
        </aside>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm pt-[76px]">
            <div className="bg-white border-b-4 border-black flex flex-col">
              <NavItem name="Dashboard" icon={LayoutDashboard} />
              {user === 'admin' && <NavItem name="Supply" icon={Waves} />}
              <NavItem name="Usage" icon={Droplets} />
              <NavItem name="Alerts" icon={AlertTriangle} />
              {user === 'admin' && <NavItem name="Reports" icon={BarChart3} />}
              <NavItem name="Tips" icon={Info} />
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="p-6 md:p-10 max-w-7xl mx-auto w-full">
          <div className="flex justify-between items-center mb-10">
            <h2 className="text-4xl font-bold uppercase italic tracking-tighter border-b-8 border-[#FFE500] leading-none pb-2">
              {activeTab}
            </h2>
          </div>

          {activeTab === 'Dashboard' && <Dashboard />}
          {activeTab === 'Supply' && <SupplyView />}
          {activeTab === 'Usage' && <UsageView />}
          {activeTab === 'Alerts' && <AlertsView />}
          {activeTab === 'Reports' && <ReportsView />}
          {activeTab === 'Tips' && <TipsView />}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t-4 border-black grid grid-cols-4 z-50">
        <button onClick={() => setActiveTab('Dashboard')} className={`p-3 flex justify-center ${activeTab === 'Dashboard' ? 'bg-[#FFE500]' : ''}`}>
          <LayoutDashboard size={20} />
        </button>
        <button onClick={() => setActiveTab('Usage')} className={`p-3 flex justify-center ${activeTab === 'Usage' ? 'bg-[#FFE500]' : ''}`}>
          <Droplets size={20} />
        </button>
        <button onClick={() => setActiveTab('Alerts')} className={`p-3 flex justify-center ${activeTab === 'Alerts' ? 'bg-[#FFE500]' : ''}`}>
          <AlertTriangle size={20} />
        </button>
        <button onClick={() => setActiveTab('Tips')} className={`p-3 flex justify-center ${activeTab === 'Tips' ? 'bg-[#FFE500]' : ''}`}>
          <Info size={20} />
        </button>
      </div>
      
      {/* Spacer for mobile bottom bar */}
      <div className="lg:hidden h-16"></div>
    </div>
  );
}
