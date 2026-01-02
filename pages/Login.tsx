import React, { useState } from 'react';
import { db } from '../services/db';
import { User } from '../types';
import { Activity, Lock, User as UserIcon, ShieldCheck, CreditCard, ScanLine } from 'lucide-react';
import Logo from '../components/Logo';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [activeTab, setActiveTab] = useState<'staff' | 'admin'>('staff');
  
  // Admin State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  // Staff State
  const [staffCode, setStaffCode] = useState('');
  
  const [error, setError] = useState('');

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = db.login(username, password);
    if (user) {
      onLogin(user);
    } else {
      setError('بيانات المدير غير صحيحة');
    }
  };

  const handleStaffLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if(!staffCode.trim()) return;
    
    const user = db.loginStaff(staffCode);
    if (user) {
      onLogin(user);
    } else {
      setError('كود الموظف غير مسجل بالنظام');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-medical-50 to-emerald-100 p-4">
      <div className="bg-white w-full max-w-lg rounded-[2rem] shadow-2xl overflow-hidden flex flex-col border border-white/60 backdrop-blur-sm relative z-10">
        
        {/* Header Section */}
        <div className="bg-slate-800 p-10 text-center relative overflow-hidden">
             {/* Decorative */}
             <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
             <div className="absolute -top-10 -right-10 w-40 h-40 bg-medical-500 rounded-full blur-3xl opacity-20"></div>
             
             <div className="flex justify-center mb-4 relative z-10">
                 <Logo variant="light" size="lg" />
             </div>
             <p className="text-slate-400 text-sm font-medium">نظام آمن لإدارة المخزون الطبي والطلبيات</p>
        </div>
        
        {/* Tabs */}
        <div className="flex border-b border-slate-100">
            <button 
                onClick={() => {setActiveTab('staff'); setError('');}}
                className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === 'staff' ? 'text-medical-600 bg-white border-b-2 border-medical-600' : 'text-slate-400 bg-slate-50 hover:bg-slate-100'}`}>
                <ScanLine size={18} />
                دخول الموظفين
            </button>
            <button 
                onClick={() => {setActiveTab('admin'); setError('');}}
                className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === 'admin' ? 'text-slate-800 bg-white border-b-2 border-slate-800' : 'text-slate-400 bg-slate-50 hover:bg-slate-100'}`}>
                <ShieldCheck size={18} />
                دخول الإدارة
            </button>
        </div>

        <div className="p-10">
            {error && (
                <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-2xl text-sm font-bold text-center border border-red-100 flex items-center justify-center gap-2 animate-bounce">
                   <span>⚠️</span> {error}
                </div>
            )}
            
            {activeTab === 'staff' ? (
                <form onSubmit={handleStaffLogin} className="space-y-6">
                    <div className="text-center mb-6">
                        <h3 className="text-xl font-bold text-slate-800">أهلاً بك!</h3>
                        <p className="text-slate-500 text-sm">أدخل الكود الخاص بك لتسجيل الدخول</p>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-600 mb-2">كود الموظف</label>
                        <div className="relative group">
                            <CreditCard className="absolute right-4 top-4 text-slate-400 group-focus-within:text-medical-600 transition-colors" size={24} />
                            <input
                                type="text"
                                value={staffCode}
                                onChange={(e) => setStaffCode(e.target.value)}
                                className="w-full pr-14 pl-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-medical-500/20 focus:border-medical-500 transition-all text-slate-800 font-bold text-center text-xl tracking-widest placeholder:font-normal placeholder:tracking-normal placeholder:text-base"
                                placeholder="XXXX"
                                autoFocus
                            />
                        </div>
                    </div>
                    
                    <button
                        type="submit"
                        className="w-full bg-medical-600 hover:bg-medical-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-medical-500/30 transition-all transform hover:-translate-y-1 active:translate-y-0 text-lg flex items-center justify-center gap-2"
                    >
                        <ScanLine size={20} />
                        تسجيل الدخول
                    </button>
                </form>
            ) : (
                <form onSubmit={handleAdminLogin} className="space-y-6">
                     <div className="text-center mb-6">
                        <h3 className="text-xl font-bold text-slate-800">لوحة الإدارة</h3>
                        <p className="text-slate-500 text-sm">أدخل بيانات المدير للمتابعة</p>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-600 mb-2">اسم المستخدم</label>
                        <div className="relative group">
                            <UserIcon className="absolute right-4 top-3.5 text-slate-400 group-focus-within:text-slate-800 transition-colors" size={20} />
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full pr-12 pl-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/50 focus:border-slate-500 transition-all text-slate-800 font-bold"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-600 mb-2">كلمة المرور</label>
                        <div className="relative group">
                            <Lock className="absolute right-4 top-3.5 text-slate-400 group-focus-within:text-slate-800 transition-colors" size={20} />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pr-12 pl-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/50 focus:border-slate-500 transition-all text-slate-800 font-bold"
                            />
                        </div>
                    </div>
                    
                    <button
                        type="submit"
                        className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-4 rounded-xl shadow-lg shadow-slate-500/30 transition-all transform hover:-translate-y-1 active:translate-y-0"
                    >
                        دخول المدير
                    </button>
                </form>
            )}

            <div className="mt-8 text-center border-t border-slate-100 pt-6">
                 <p className="text-xs text-slate-400 font-mono font-medium">System v1.2 • Powered by Alzoz OS</p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Login;