import React, { useState } from 'react';
import { db } from '../services/db';
import { Item } from '../types';
import { ArrowUpRight, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Outgoing = () => {
  const navigate = useNavigate();
  const [items] = useState<Item[]>(db.getItems());
  const [selectedItem, setSelectedItem] = useState('');
  const [quantity, setQuantity] = useState(0);
  const [department, setDepartment] = useState('');
  const [notes, setNotes] = useState('');
  
  // Validation State
  const selectedItemObj = items.find(i => i.id === selectedItem);
  const maxQty = selectedItemObj ? selectedItemObj.quantity : 0;

  const handleSubmit = () => {
    if (!selectedItem || !department || quantity <= 0) {
        alert('يرجى تعبئة جميع الحقول بشكل صحيح');
        return;
    }
    if (quantity > maxQty) {
        alert('الرصيد غير كافي');
        return;
    }

    const success = db.addTransaction({
        type: 'OUT',
        itemId: selectedItem,
        quantity: quantity,
        recipientOrSupplier: department,
        notes: notes
    });

    if(success) {
        alert('تم صرف المواد بنجاح');
        navigate('/');
    } else {
        alert('حدث خطأ أثناء الصرف');
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
        <div className="bg-white p-8 rounded-2xl shadow-xl shadow-slate-200 border border-slate-100">
            <div className="flex items-center gap-3 mb-8 pb-6 border-b border-slate-100">
                 <div className="bg-amber-100 p-3 rounded-xl text-amber-600">
                    <ArrowUpRight size={32} />
                 </div>
                 <div>
                     <h2 className="text-2xl font-bold text-slate-800">صرف مواد طبية</h2>
                     <p className="text-slate-500">تسجيل خروج مواد من المخزن إلى الأقسام</p>
                 </div>
            </div>

            <div className="space-y-6">
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">القسم / الجهة المستلمة</label>
                    <select value={department} onChange={e => setDepartment(e.target.value)} className="w-full border p-4 rounded-xl bg-slate-50 focus:bg-white outline-none focus:ring-2 focus:ring-amber-500 text-lg">
                        <option value="">اختر القسم...</option>
                        <option value="الطوارئ">الطوارئ</option>
                        <option value="العناية المركزة">العناية المركزة</option>
                        <option value="العمليات">العمليات</option>
                        <option value="المختبر">المختبر</option>
                        <option value="الأشعة">الأشعة</option>
                        <option value="الباطنية">الباطنية</option>
                        <option value="الجراحة">الجراحة</option>
                        <option value="أخرى">أخرى</option>
                    </select>
                </div>

                <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100">
                    <div className="mb-4">
                        <label className="block text-sm font-bold text-amber-900 mb-2">الصنف المراد صرفه</label>
                        <select value={selectedItem} onChange={e => {setSelectedItem(e.target.value); setQuantity(0);}} className="w-full border border-amber-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-amber-500">
                            <option value="">بحث عن صنف...</option>
                            {items.filter(i => i.quantity > 0).map(i => (
                                <option key={i.id} value={i.id}>{i.name} (الرصيد: {i.quantity} {i.unit})</option>
                            ))}
                        </select>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex-1">
                             <label className="block text-sm font-bold text-amber-900 mb-2">الكمية</label>
                             <input 
                                type="number" 
                                min="1" 
                                max={maxQty} 
                                value={quantity} 
                                onChange={e => setQuantity(parseInt(e.target.value))} 
                                className="w-full border border-amber-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-amber-500 font-bold text-lg" 
                                disabled={!selectedItem}
                             />
                        </div>
                        {selectedItemObj && (
                             <div className="bg-white px-4 py-2 rounded-lg border border-amber-200 text-center">
                                 <p className="text-xs text-slate-500">الرصيد المتاح</p>
                                 <p className="text-xl font-bold text-amber-600">{maxQty}</p>
                             </div>
                        )}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">ملاحظات</label>
                    <textarea value={notes} onChange={e => setNotes(e.target.value)} className="w-full border p-3 rounded-xl bg-slate-50 outline-none focus:ring-2 focus:ring-amber-500" rows={3}></textarea>
                </div>

                <button 
                    onClick={handleSubmit} 
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2 text-lg">
                    <Save size={24} />
                    <span>تأكيد الصرف</span>
                </button>
            </div>
        </div>
    </div>
  );
};

export default Outgoing;
