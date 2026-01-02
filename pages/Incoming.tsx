import React, { useState } from 'react';
import { db } from '../services/db';
import { Item } from '../types';
import { CheckCircle, Search, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Incoming = () => {
  const navigate = useNavigate();
  const [items] = useState<Item[]>(db.getItems());
  const [selectedItem, setSelectedItem] = useState('');
  const [quantity, setQuantity] = useState(0);
  const [supplier, setSupplier] = useState('');
  const [orderNum, setOrderNum] = useState('');
  const [notes, setNotes] = useState('');
  const [cart, setCart] = useState<{item: Item, qty: number}[]>([]);

  const handleAddToCart = () => {
    if (!selectedItem || quantity <= 0) return;
    const item = items.find(i => i.id === selectedItem);
    if(item) {
        setCart([...cart, { item, qty: quantity }]);
        setSelectedItem('');
        setQuantity(0);
    }
  };

  const handleSubmit = () => {
    if (cart.length === 0 || !supplier) {
        alert('يجب إضافة أصناف وتحديد المورد');
        return;
    }

    let success = true;
    cart.forEach(c => {
        const result = db.addTransaction({
            type: 'IN',
            itemId: c.item.id,
            quantity: c.qty,
            recipientOrSupplier: supplier,
            orderNumber: orderNum,
            notes: notes
        });
        if(!result) success = false;
    });

    if(success) {
        alert('تم حفظ عملية الاستلام بنجاح');
        navigate('/');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
      {/* Form Side */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-lg mb-4 text-emerald-800 flex items-center gap-2">
                <CheckCircle size={20} /> بيانات التوريد
            </h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                    <label className="block text-sm font-medium text-slate-500 mb-1">اسم المورد / الشركة</label>
                    <input type="text" value={supplier} onChange={e => setSupplier(e.target.value)} className="w-full border p-2.5 rounded-xl bg-slate-50 focus:bg-white transition-colors outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-500 mb-1">رقم الطلبية / الفاتورة</label>
                    <input type="text" value={orderNum} onChange={e => setOrderNum(e.target.value)} className="w-full border p-2.5 rounded-xl bg-slate-50 focus:bg-white transition-colors outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
            </div>
            
            <hr className="my-6 border-slate-100" />

            <div className="bg-emerald-50 p-6 rounded-xl border border-emerald-100">
                <h4 className="font-bold text-emerald-800 mb-3">إضافة أصناف للطلبية</h4>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-emerald-700 mb-1">الصنف</label>
                        <select value={selectedItem} onChange={e => setSelectedItem(e.target.value)} className="w-full border p-2.5 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500">
                            <option value="">اختر الصنف...</option>
                            {items.map(i => <option key={i.id} value={i.id}>{i.name} ({i.quantity} {i.unit})</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-emerald-700 mb-1">الكمية المستلمة</label>
                        <input type="number" min="1" value={quantity} onChange={e => setQuantity(parseInt(e.target.value))} className="w-full border p-2.5 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500" />
                    </div>
                    <button onClick={handleAddToCart} className="bg-emerald-600 text-white p-2.5 rounded-xl font-bold hover:bg-emerald-700 transition-colors">إضافة</button>
                </div>
            </div>
            
            <div className="mt-4">
                 <label className="block text-sm font-medium text-slate-500 mb-1">ملاحظات</label>
                 <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2} className="w-full border p-2.5 rounded-xl bg-slate-50 outline-none focus:ring-2 focus:ring-emerald-500"></textarea>
            </div>
        </div>
      </div>

      {/* Cart Summary Side */}
      <div className="lg:col-span-1">
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-emerald-100 h-full flex flex-col">
             <h3 className="font-bold text-lg mb-4 text-slate-800">ملخص الطلبية</h3>
             <div className="flex-1 overflow-y-auto space-y-3">
                {cart.length === 0 ? (
                    <div className="text-center text-slate-400 mt-10">لم يتم إضافة أصناف</div>
                ) : (
                    cart.map((c, idx) => (
                        <div key={idx} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
                            <div>
                                <p className="font-bold text-slate-700">{c.item.name}</p>
                                <p className="text-xs text-slate-500">الكود: {c.item.code}</p>
                            </div>
                            <div className="font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg">
                                +{c.qty}
                            </div>
                        </div>
                    ))
                )}
             </div>
             <div className="mt-6 pt-6 border-t border-slate-100">
                 <button onClick={handleSubmit} disabled={cart.length === 0} className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-slate-800 disabled:opacity-50 shadow-xl shadow-slate-200 transition-all active:scale-95 flex items-center justify-center gap-2">
                     <Save size={20} />
                     <span>حفظ واستلام</span>
                 </button>
             </div>
        </div>
      </div>
    </div>
  );
};

export default Incoming;
