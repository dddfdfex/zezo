import React, { useState } from 'react';
import { db } from '../services/db';
import { FileText, Download, Printer, Activity } from 'lucide-react';
import { Transaction } from '../types';

const Reports = () => {
  const [reportType, setReportType] = useState<'inventory' | 'transactions'>('inventory');
  const config = db.getConfig();

  const handlePrint = () => {
    window.print();
  };
  
  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,\uFEFF"; 
    
    if (reportType === 'inventory') {
        const items = db.getItems();
        csvContent += "الكود,الاسم,الفئة,الرصيد,الوحدة,الحد الأدنى\n";
        items.forEach(i => {
             const cat = db.getCategories().find(c => c.id === i.categoryId)?.name || '';
             csvContent += `${i.code},${i.name},${cat},${i.quantity},${i.unit},${i.minLevel}\n`;
        });
    } else {
        const txs = db.getTransactions();
        csvContent += "التاريخ,النوع,الصنف,الكمية,الطرف الآخر,المستخدم\n";
        txs.forEach(t => {
            const item = db.getItems().find(i => i.id === t.itemId)?.name || 'محذوف';
            csvContent += `${t.date},${t.type},${item},${t.quantity},${t.recipientOrSupplier},${t.user}\n`;
        });
    }
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Report_${reportType}_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const today = new Date().toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="space-y-6">
       <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 no-print">
           <div>
               <h3 className="font-bold text-xl text-slate-800">مركز التقارير</h3>
               <p className="text-slate-500 text-sm mt-1">عرض وطباعة تقارير النظام الدورية</p>
           </div>
           <div className="flex bg-slate-100 p-1.5 rounded-xl">
               <button 
                onClick={() => setReportType('inventory')}
                className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${reportType === 'inventory' ? 'bg-white shadow text-medical-700' : 'text-slate-500 hover:text-slate-700'}`}>
                جرد المخزون الحالي
               </button>
               <button 
                onClick={() => setReportType('transactions')}
                className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${reportType === 'transactions' ? 'bg-white shadow text-medical-700' : 'text-slate-500 hover:text-slate-700'}`}>
                سجل الحركات (وارد/صادر)
               </button>
           </div>
       </div>

       {/* Report Container */}
       <div className="bg-white p-10 rounded-2xl shadow-sm border border-slate-100 min-h-[800px] flex flex-col" id="report-area">
            
            {/* Print Header (Visible only in Print or Top of UI) */}
            <div className="border-b-2 border-slate-800 pb-6 mb-8">
                <div className="flex justify-between items-start">
                    <div className="text-right">
                        <h1 className="text-3xl font-bold text-slate-900 mb-2">{config.hospitalName}</h1>
                        <p className="text-slate-600 font-bold text-lg">{config.subTitle}</p>
                        <p className="text-slate-500 mt-2">تقرير: <span className="text-medical-700 font-bold">{reportType === 'inventory' ? 'جرد شامل للمخزون' : 'سجل حركة المواد'}</span></p>
                    </div>
                    <div className="flex flex-col items-end text-left">
                         <div className="w-16 h-16 bg-medical-600 text-white rounded-xl flex items-center justify-center mb-2">
                             <Activity size={32} />
                         </div>
                         <p className="text-sm font-bold text-slate-800">تاريخ التقرير</p>
                         <p className="text-sm text-slate-600 font-mono">{today}</p>
                    </div>
                </div>
            </div>

            {/* Actions Toolbar */}
            <div className="flex justify-end gap-3 mb-6 no-print">
                <button onClick={handlePrint} className="flex items-center gap-2 bg-slate-800 text-white px-5 py-2.5 rounded-xl hover:bg-slate-900 transition-colors shadow-lg font-bold">
                    <Printer size={18} /> طباعة التقرير
                </button>
                <button onClick={handleExportCSV} className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-xl hover:bg-emerald-700 transition-colors shadow-lg font-bold">
                    <Download size={18} /> تصدير Excel
                </button>
            </div>

            {/* Content Table */}
            <div className="flex-1">
                {reportType === 'inventory' ? (
                    <div className="overflow-hidden rounded-lg border border-slate-200">
                        <table className="w-full text-right text-sm border-collapse">
                            <thead className="bg-slate-100 text-slate-800">
                                <tr>
                                    <th className="p-4 border-b border-slate-300 font-bold">#</th>
                                    <th className="p-4 border-b border-slate-300 font-bold">كود الصنف</th>
                                    <th className="p-4 border-b border-slate-300 font-bold">اسم الصنف</th>
                                    <th className="p-4 border-b border-slate-300 font-bold">الفئة</th>
                                    <th className="p-4 border-b border-slate-300 font-bold text-center">الكمية</th>
                                    <th className="p-4 border-b border-slate-300 font-bold text-center">الوحدة</th>
                                    <th className="p-4 border-b border-slate-300 font-bold text-center">الحد الأدنى</th>
                                </tr>
                            </thead>
                            <tbody>
                                {db.getItems().map((item, index) => {
                                    const isLow = item.quantity <= item.minLevel;
                                    return (
                                        <tr key={item.id} className="even:bg-slate-50 print:even:bg-slate-50">
                                            <td className="p-3 border-b border-slate-200 text-slate-500">{index + 1}</td>
                                            <td className="p-3 border-b border-slate-200 font-mono font-bold text-slate-700">{item.code}</td>
                                            <td className="p-3 border-b border-slate-200 font-bold text-slate-800">{item.name}</td>
                                            <td className="p-3 border-b border-slate-200 text-slate-600">{db.getCategories().find(c => c.id === item.categoryId)?.name}</td>
                                            <td className={`p-3 border-b border-slate-200 font-bold text-center ${isLow ? 'text-red-600' : 'text-emerald-700'}`}>{item.quantity}</td>
                                            <td className="p-3 border-b border-slate-200 text-center">{item.unit}</td>
                                            <td className="p-3 border-b border-slate-200 text-center text-slate-500">{item.minLevel}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                     <div className="overflow-hidden rounded-lg border border-slate-200">
                        <table className="w-full text-right text-sm border-collapse">
                            <thead className="bg-slate-100 text-slate-800">
                                <tr>
                                    <th className="p-4 border-b border-slate-300 font-bold">الوقت</th>
                                    <th className="p-4 border-b border-slate-300 font-bold">نوع الحركة</th>
                                    <th className="p-4 border-b border-slate-300 font-bold">الصنف</th>
                                    <th className="p-4 border-b border-slate-300 font-bold text-center">الكمية</th>
                                    <th className="p-4 border-b border-slate-300 font-bold">الجهة (المصدر/المستلم)</th>
                                    <th className="p-4 border-b border-slate-300 font-bold">المستخدم</th>
                                </tr>
                            </thead>
                            <tbody>
                                {db.getTransactions().map(tx => (
                                    <tr key={tx.id} className="even:bg-slate-50 print:even:bg-slate-50">
                                        <td className="p-3 border-b border-slate-200 text-xs font-mono" dir="ltr">{new Date(tx.date).toLocaleString('en-US', {hour12:false, dateStyle:'short', timeStyle:'short'})}</td>
                                        <td className="p-3 border-b border-slate-200">
                                            <span className={`px-2 py-1 rounded text-xs font-bold border ${tx.type === 'IN' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                                                {tx.type === 'IN' ? 'استلام توريد' : 'صرف مخزني'}
                                            </span>
                                        </td>
                                        <td className="p-3 border-b border-slate-200 font-bold text-slate-700">{db.getItems().find(i => i.id === tx.itemId)?.name || 'صنف محذوف'}</td>
                                        <td className="p-3 border-b border-slate-200 font-bold text-center" dir="ltr">{tx.quantity}</td>
                                        <td className="p-3 border-b border-slate-200 text-slate-600">{tx.recipientOrSupplier}</td>
                                        <td className="p-3 border-b border-slate-200 text-xs text-slate-500">{tx.user}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            
            {/* Print Footer */}
            <div className="mt-8 pt-8 border-t-2 border-slate-200 flex justify-between items-center text-xs text-slate-400">
                <div>
                     <p>تم استخراج هذا التقرير آلياً من النظام</p>
                     <p>التوقيع / الختم: ...........................................</p>
                </div>
                <div className="text-left font-mono">
                    Powered by Alzoz OS
                </div>
            </div>
       </div>
    </div>
  );
};

export default Reports;