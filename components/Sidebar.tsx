import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Package, ArrowDownToLine, ArrowUpFromLine, FileText, Settings, LogOut, History } from 'lucide-react';
import { db } from '../services/db';
import Logo from './Logo';

const Sidebar = ({ onLogout }: { onLogout: () => void }) => {
  const currentUser = db.getCurrentUser();
  const isAdmin = currentUser?.role === 'admin';
  
  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
      isActive
        ? 'bg-medical-600 text-white shadow-lg shadow-medical-200 font-bold'
        : 'text-slate-500 hover:bg-medical-50 hover:text-medical-700 font-medium'
    }`;

  return (
    <aside className="w-64 bg-white border-l border-slate-200 h-screen flex flex-col shadow-xl z-20">
      <div className="p-6 border-b border-slate-100 flex flex-col items-center text-center">
        <Logo size="md" className="mb-2" />
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        <NavLink to="/" className={navClass}>
          <LayoutDashboard size={20} />
          <span>لوحة التحكم</span>
        </NavLink>
        <NavLink to="/inventory" className={navClass}>
          <Package size={20} />
          <span>إدارة الأصناف</span>
        </NavLink>
        <NavLink to="/incoming" className={navClass}>
          <ArrowDownToLine size={20} />
          <span>استلام طلبية</span>
        </NavLink>
        <NavLink to="/outgoing" className={navClass}>
          <ArrowUpFromLine size={20} />
          <span>صرف منتجات</span>
        </NavLink>
        <NavLink to="/logs" className={navClass}>
            <History size={20} />
            <span>سجل الحركات</span>
        </NavLink>
        <NavLink to="/reports" className={navClass}>
          <FileText size={20} />
          <span>التقارير</span>
        </NavLink>
        
        {isAdmin && (
            <div className="pt-4 mt-2 border-t border-slate-100">
                <NavLink to="/settings" className={navClass}>
                    <Settings size={20} />
                    <span>إعدادات النظام</span>
                </NavLink>
            </div>
        )}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <button
          onClick={onLogout}
          className="flex items-center gap-3 px-4 py-3 w-full text-red-500 hover:bg-red-50 rounded-xl transition-colors font-bold"
        >
          <LogOut size={20} />
          <span>تسجيل خروج</span>
        </button>
        <div className="mt-4 text-center text-xs text-slate-400 font-mono">
          Alzoz OS v1.2
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;