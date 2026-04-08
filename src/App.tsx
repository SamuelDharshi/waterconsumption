import { useState, useEffect, FormEvent } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

interface UsageLog {
  id: string;
  created_at: string;
  activity_type: string;
  volume_liters: number;
}

interface Alert {
  id: string;
  created_at: string;
  alert_message: string;
  is_resolved: boolean;
}

// Mock Data
const MOCK_LOGS: UsageLog[] = [
  { id: '1', created_at: new Date().toISOString(), activity_type: 'Shower', volume_liters: 45 },
  { id: '2', created_at: new Date().toISOString(), activity_type: 'Kitchen', volume_liters: 12.5 },
  { id: '3', created_at: new Date().toISOString(), activity_type: 'Toilet', volume_liters: 6 },
];

const MOCK_ALERTS: Alert[] = [
  { id: 'a1', created_at: new Date().toISOString(), alert_message: 'High usage detected in Garden!', is_resolved: false },
];

const MOCK_WEEKLY = [
  { day: 'Mon', volume: 120 },
  { day: 'Tue', volume: 150 },
  { day: 'Wed', volume: 480 },
  { day: 'Thu', volume: 190 },
  { day: 'Fri', volume: 210 },
  { day: 'Sat', volume: 340 },
  { day: 'Sun', volume: 95 },
];

export default function App() {
  const [logs, setLogs] = useState<UsageLog[]>(MOCK_LOGS);
  const [alerts, setAlerts] = useState<Alert[]>(MOCK_ALERTS);
  const [weeklyData] = useState(MOCK_WEEKLY);
  const [activityType, setActivityType] = useState('Shower');
  const [volume, setVolume] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!volume) return;

    const newLog: UsageLog = {
      id: Math.random().toString(36).substr(2, 9),
      created_at: new Date().toISOString(),
      activity_type: activityType,
      volume_liters: parseFloat(volume)
    };

    setLogs([newLog, ...logs]);
    setVolume('');

    // Mock leak detection
    if (parseFloat(volume) > 100) {
      const newAlert: Alert = {
        id: Math.random().toString(36).substr(2, 9),
        created_at: new Date().toISOString(),
        alert_message: `High usage detected: ${volume}L for ${activityType}`,
        is_resolved: false
      };
      setAlerts([newAlert, ...alerts]);
    }
  };

  const dismissAlert = (id: string) => {
    setAlerts(alerts.filter(a => a.id !== id));
  };

  const totalUsage = logs.reduce((sum, log) => sum + Number(log.volume_liters), 0);

  return (
    <div className="max-w-2xl mx-auto p-6 font-sans bg-slate-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-8 text-blue-600 text-center">AquaTrack Pro (Demo)</h1>

      {/* Alerts UI */}
      {alerts.length > 0 && (
        <div className="mb-8 space-y-2">
          {alerts.map(alert => (
            <div key={alert.id} className="bg-red-100 border-l-4 border-red-500 p-4 flex justify-between items-center shadow-sm rounded-r">
              <div className="flex items-center">
                <span className="text-red-700 font-bold mr-2">⚠️</span>
                <p className="text-red-700 text-sm font-medium">{alert.alert_message}</p>
              </div>
              <button 
                onClick={() => dismissAlert(alert.id)}
                className="text-xs bg-red-200 hover:bg-red-300 text-red-800 px-2 py-1 rounded font-bold transition"
              >
                Dismiss
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          {/* Form Section */}
          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm mb-8 border border-slate-200">
            <h2 className="text-lg font-bold mb-4 text-slate-800">Log Usage</h2>
            <div className="mb-4">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Activity</label>
              <select 
                value={activityType} 
                onChange={(e) => setActivityType(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option>Shower</option>
                <option>Toilet</option>
                <option>Kitchen</option>
                <option>Garden</option>
                <option>Other</option>
              </select>
            </div>
            <div className="mb-4">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Liters</label>
              <input 
                type="number" 
                step="0.1"
                value={volume} 
                onChange={(e) => setVolume(e.target.value)}
                placeholder="0.0"
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>
            <button 
              type="submit" 
              className="w-full bg-blue-600 text-white p-3 rounded-lg font-bold hover:bg-blue-700 transition shadow-md"
            >
              Log Water
            </button>
          </form>

          {/* Stats Card */}
          <div className="bg-white p-6 rounded-xl text-center mb-8 border border-slate-200 shadow-sm">
            <h2 className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-1">Today's Total</h2>
            <p className="text-5xl font-black text-blue-600">{totalUsage.toFixed(1)} <span className="text-xl font-normal text-slate-400">L</span></p>
          </div>
        </div>

        <div>
          {/* Weekly Report (Recharts) */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mb-8">
            <h2 className="text-lg font-bold mb-6 text-slate-800">Weekly Report</h2>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                  />
                  <Bar dataKey="volume" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* History List */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="text-lg font-bold mb-4 text-slate-800">Today's Logs</h3>
            {loading ? (
              <p className="text-slate-400 text-sm">Loading...</p>
            ) : logs.length === 0 ? (
              <p className="text-slate-400 text-sm italic">No logs yet.</p>
            ) : (
              <ul className="space-y-3">
                {logs.map((log) => (
                  <li key={log.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
                    <span className="text-sm font-semibold text-slate-700">{log.activity_type}</span>
                    <span className="text-blue-600 font-bold">{log.volume_liters}L</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Tip of the Day Section */}
      <div className="mt-12 bg-blue-50 p-6 rounded-2xl border border-blue-100 text-center">
        <h3 className="text-sm font-bold text-blue-500 uppercase tracking-wider mb-2">Tip of the Day</h3>
        <p className="text-blue-900 font-medium italic">
          "{[
            "Take shorter showers to save up to 10 liters per minute.",
            "Fix leaky faucets immediately; a slow drip can waste 20 liters a day.",
            "Turn off the tap while brushing your teeth to save 6 liters per minute.",
            "Use a watering can for plants instead of a hose to target roots directly.",
            "Only run the dishwasher or washing machine when you have a full load."
          ][new Date().getDate() % 5]}"
        </p>
      </div>
    </div>
  );
}
