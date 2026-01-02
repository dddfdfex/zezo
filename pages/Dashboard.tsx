import React, { useEffect, useState } from 'react';
import { db } from '../services/db';
import { Item, Transaction } from '../types';
import StatsCard from '../components/StatsCard';
import { Box, AlertTriangle, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalItems: 0,
    lowStock: 0,
    totalIn: 0,
    totalOut: 0,
    recentTxs: [] as Transaction[]
  });

  useEffect(() => {
    const items = db.getItems();
    const txs = db.getTransactions();
    
    setStats({
      totalItems: items.length,
      lowStock: items.filter(i => i.quantity <= i.minLevel).length,
      totalIn: txs.filter(t => t.type === 'IN').length,
      totalOut: txs.filter(t => t.type === 'OUT').length,
      recentTxs: txs.slice(0, 5)
    });
  }, []);

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
            title="إجمالي الأصناف" 
            value={stats.totalItems} 
            icon={<Box size={24} />} 
            color="bg-blue-500" 
        />
        <StatsCard 
            title="نواقص المخزون" 
            value={stats.lowStock} 
            icon={<AlertTriangle size={24} />} 
            color="bg-red-500" 
        />
        <StatsCard 
            title="حركات الاستلام" 
            value={stats.totalIn} 
            icon={<ArrowDownLeft size={24} />} 
            color="bg-emerald-500" 
        />
        <StatsCard 
            title="حركات الصرف" 
            value={stats.totalOut} 
            icon={<ArrowUpRight size={24} />} 
            color="bg-amber-500" 
        />
      </div>

      {/* Main Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-96">
        {/* Quick Actions */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-center gap-4">
             <h3 className="font-bold text-lg text-slate-800 mb-2">إجراءات سريعة</h3>
             <Link to="/incoming" className="flex items-center justify-between p-4 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl transition-colors group">
                <span className="font-bold">استلام طلبية جديدة</span>
                <ArrowDownLeft className="transform group-hover:scale-110 transition-transform" />
             </Link>
             <Link to="/outgoing" className="flex items-center justify-between p-4 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-xl transition-colors group">
                <span className="font-bold">صرف منتجات للقسم</span>
                <ArrowUpRight className="transform group-hover:scale-110 transition-transform" />
             </Link>
             <Link to="/reports" className="flex items-center justify-between p-4 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl transition-colors group">
                <span className="font-bold">طباعة تقارير المخزون</span>
                <Box className="transform group-hover:scale-110 transition-transform" />
             </Link>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
            <h3 className="font-bold text-lg text-slate-800 mb-4">أحدث الحركات</h3>
            <div className="overflow-auto flex-1">
                <table className="w-full text-sm text-right">
                    <thead className="bg-slate-50 text-slate-500 font-medium">
                        <tr>
                            <th className="p-3 rounded-r-lg">النوع</th>
                            <th className="p-3">الصنف</th>
                            <th className="p-3">الكمية</th>
                            <th className="p-3">المصدر/المستلم</th>
                            <th className="p-3 rounded-l-lg">التوقيت</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {stats.recentTxs.length === 0 ? (
                            <tr><td colSpan={5} className="p-4 text-center text-slate-400">لا توجد حركات مسجلة</td></tr>
                        ) : (
                            stats.recentTxs.map(tx => {
                                const item = db.getItems().find(i => i.id === tx.itemId);
                                return (
                                    <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="p-3">
                                            <span className={`px-2 py-1 rounded text-xs font-bold ${tx.type === 'IN' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                                {tx.type === 'IN' ? 'استلام' : 'صرف'}
                                            </span>
                                        </td>
                                        <td className="p-3 font-medium text-slate-700">{item?.name || 'صنف محذوف'}</td>
                                        <td className="p-3 text-slate-900 font-bold" dir="ltr">{tx.quantity}</td>
                                        <td className="p-3 text-slate-600">{tx.recipientOrSupplier}</td>
                                        <td className="p-3 text-slate-400 text-xs">{new Date(tx.date).toLocaleTimeString('ar-EG')}</td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
