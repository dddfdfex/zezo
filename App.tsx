import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Bell, Search } from 'lucide-react';
import { db } from './services/db';
import { User, Notification } from './types';
import Sidebar from './components/Sidebar';
import Clock from './components/Clock';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Incoming from './pages/Incoming';
import Outgoing from './pages/Outgoing';
import Reports from './pages/Reports';
import Logs from './pages/Logs';
import Settings from './pages/Settings';

// Helper to update title based on route
const RouteTitle = () => {
  const location = useLocation();
  const config = db.getConfig();
  
  const titles: Record<string, string> = {
    '/': 'لوحة التحكم',
    '/inventory': 'المخزون والأصناف',
    '/incoming': 'استلام طلبية توريد',
    '/outgoing': 'صرف منتجات طبية',
    '/reports': 'التقارير والإحصائيات',
    '/logs': 'سجل الحركات',
    '/settings': 'إعدادات النظام'
  };
  return <h2 className="text-2xl font-bold text-slate-800">{titles[location.pathname] || config.hospitalName}</h2>;
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  useEffect(() => {
    const session = db.getCurrentUser();
    if (session) setUser(session);
    setLoading(false);
    refreshNotifications();
    
    // Polling for updates (simple way to keep UI in sync in this simple app)
    const interval = setInterval(() => refreshNotifications(), 5000);
    return () => clearInterval(interval);
  }, []);

  const refreshNotifications = () => {
    setNotifications(db.getNotifications());
  };

  const handleLogin = (u: User) => {
    setUser(u);
  };

  const handleLogout = () => {
    db.logout();
    setUser(null);
  };

  if (loading) return <div className="flex h-screen items-center justify-center bg-medical-50 text-medical-600">جاري التحميل...</div>;

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <HashRouter>
      <div className="flex h-screen bg-slate-50 text-slate-900 font-sans">
        <Sidebar onLogout={handleLogout} />
        
        <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
          {/* Header */}
          <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 shadow-sm shrink-0 z-10">
            <RouteTitle />
            
            <div className="flex items-center gap-6">
               <Clock />

               <div className="relative">
                 <button 
                    onClick={() => setShowNotifMenu(!showNotifMenu)}
                    className="relative p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-600">
                    <Bell size={24} />
                    {unreadCount > 0 && (
                        <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 border-2 border-white rounded-full flex items-center justify-center text-[8px] text-white font-bold">
                            {unreadCount}
                        </span>
                    )}
                 </button>
                 
                 {/* Notification Dropdown */}
                 {showNotifMenu && (
                    <div className="absolute top-12 left-0 w-80 bg-white rounded-xl shadow-2xl border border-slate-100 overflow-hidden z-50">
                        <div className="p-3 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h4 className="font-bold text-sm text-slate-700">الإشعارات</h4>
                            <button onClick={() => { db.clearNotifications(); refreshNotifications(); }} className="text-xs text-medical-600 hover:underline">مسح الكل</button>
                        </div>
                        <div className="max-h-64 overflow-y-auto">
                            {notifications.length === 0 ? (
                                <div className="p-4 text-center text-slate-400 text-sm">لا توجد إشعارات جديدة</div>
                            ) : (
                                notifications.map(n => (
                                    <div key={n.id} className={`p-3 border-b border-slate-50 hover:bg-slate-50 ${n.type === 'warning' ? 'bg-red-50/50' : ''}`}>
                                        <p className="text-sm font-bold text-slate-800">{n.title}</p>
                                        <p className="text-xs text-slate-500 mt-1">{n.message}</p>
                                        <p className="text-[10px] text-slate-400 mt-2 text-left">{new Date(n.date).toLocaleTimeString('ar-EG')}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                 )}
               </div>

               <div className="flex items-center gap-3 pr-6 border-r border-slate-200">
                  <div className="text-left hidden md:block">
                      <p className="text-sm font-bold text-slate-800">{user.name}</p>
                      <p className="text-xs text-slate-500 capitalize">{user.role}</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-medical-600 text-white flex items-center justify-center font-bold text-lg shadow-md border-2 border-white">
                      {user.name.charAt(0)}
                  </div>
               </div>
            </div>
          </header>

          {/* Page Content */}
          <div className="flex-1 overflow-auto p-8 relative">
             <Routes>
               <Route path="/" element={<Dashboard />} />
               <Route path="/inventory" element={<Inventory />} />
               <Route path="/incoming" element={<Incoming />} />
               <Route path="/outgoing" element={<Outgoing />} />
               <Route path="/logs" element={<Logs />} />
               <Route path="/reports" element={<Reports />} />
               <Route path="/settings" element={<Settings />} />
               <Route path="*" element={<Navigate to="/" />} />
             </Routes>
          </div>
        </main>
      </div>
    </HashRouter>
  );
};

export default App;