import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { Item, Category } from '../types';
import { Plus, Edit2, Trash2, Search, Filter, FolderPlus, Tag, Package } from 'lucide-react';

const Inventory = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [view, setView] = useState<'items' | 'categories'>('items');
  const [search, setSearch] = useState('');
  
  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [formData, setFormData] = useState<Partial<Item>>({
    code: '', name: '', categoryId: '', unit: 'قطعة', quantity: 0, minLevel: 10, notes: ''
  });

  const [catName, setCatName] = useState('');

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setItems(db.getItems());
    setCategories(db.getCategories());
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.categoryId || !formData.code) return;
    
    db.saveItem({
      id: editingItem ? editingItem.id : '',
      ...formData as Item
    });
    
    setShowModal(false);
    setEditingItem(null);
    setFormData({ code: '', name: '', categoryId: categories[0]?.id || '', unit: 'قطعة', quantity: 0, minLevel: 10, notes: '' });
    refreshData();
  };

  const handleDeleteItem = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا الصنف نهائياً؟')) {
      db.deleteItem(id);
      refreshData();
    }
  };

  const handleOpenModal = (item?: Item) => {
    if (item) {
        setEditingItem(item);
        setFormData(item);
    } else {
        setEditingItem(null);
        setFormData({ code: '', name: '', categoryId: categories[0]?.id || '', unit: 'قطعة', quantity: 0, minLevel: 10, notes: '' });
    }
    setShowModal(true);
  }

  const handleAddCategory = () => {
      if(catName.trim()) {
          db.saveCategory({ id: '', name: catName.trim() });
          setCatName('');
          refreshData();
      }
  }

  const filteredItems = items.filter(i => 
    i.name.includes(search) || i.code.includes(search)
  );

  return (
    <div className="space-y-6 pb-10">
      {/* Header Tabs */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-2 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex p-1 gap-1">
            <button 
                onClick={() => setView('items')}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all duration-200 ${view === 'items' ? 'bg-medical-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50 hover:text-medical-600'}`}>
                <Package size={18} />
                سجل الأصناف
            </button>
            <button 
                onClick={() => setView('categories')}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all duration-200 ${view === 'categories' ? 'bg-medical-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50 hover:text-medical-600'}`}>
                <Tag size={18} />
                إدارة الفئات
            </button>
        </div>

        {view === 'items' && (
            <div className="flex w-full md:w-auto gap-3 px-2">
                <div className="relative flex-1 md:w-72">
                    <Search className="absolute right-3 top-3.5 text-slate-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="بحث سريع (الاسم أو الكود)..." 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pr-10 pl-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-medical-500 transition-all"
                    />
                </div>
                <button onClick={() => handleOpenModal()} className="bg-medical-600 hover:bg-medical-700 text-white px-5 py-3 rounded-xl flex items-center gap-2 shadow-lg shadow-medical-200 transition-all active:scale-95 whitespace-nowrap">
                    <Plus size={20} />
                    <span className="font-bold hidden sm:inline">إضافة صنف</span>
                </button>
            </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden min-h-[500px]">
        {view === 'items' ? (
             <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                    <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                        <tr>
                            <th className="p-5 w-24">الكود</th>
                            <th className="p-5">اسم الصنف</th>
                            <th className="p-5">الفئة</th>
                            <th className="p-5">الرصيد</th>
                            <th className="p-5">الحد الأدنى</th>
                            <th className="p-5 w-32">الإجراءات</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredItems.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="p-10 text-center text-slate-400 flex flex-col items-center justify-center">
                                    <Package size={48} className="mb-2 opacity-50"/>
                                    <span className="text-lg font-medium">لا توجد أصناف مطابقة للبحث</span>
                                </td>
                            </tr>
                        ) : filteredItems.map(item => {
                            const cat = categories.find(c => c.id === item.categoryId);
                            const isLow = item.quantity <= item.minLevel;
                            return (
                                <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                                    <td className="p-5 font-mono text-slate-500 font-bold">{item.code}</td>
                                    <td className="p-5 font-bold text-slate-800 text-lg">{item.name}</td>
                                    <td className="p-5">
                                        <span className="bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 inline-flex items-center gap-1">
                                            <Tag size={12} /> {cat?.name || 'غير مصنف'}
                                        </span>
                                    </td>
                                    <td className="p-5">
                                        <div className="flex items-center gap-2">
                                            <span className={`text-lg font-bold ${isLow ? 'text-red-600' : 'text-emerald-700'}`}>
                                                {item.quantity}
                                            </span>
                                            <span className="text-xs font-medium text-slate-400">{item.unit}</span>
                                        </div>
                                    </td>
                                    <td className="p-5 text-slate-500 font-medium">{item.minLevel}</td>
                                    <td className="p-5">
                                        <div className="flex gap-2 opacity-80 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => handleOpenModal(item)} className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors" title="تعديل"><Edit2 size={18} /></button>
                                            <button onClick={() => handleDeleteItem(item.id)} className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors" title="حذف"><Trash2 size={18} /></button>
                                        </div>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
             </div>
        ) : (
            <div className="p-8">
                <div className="max-w-2xl mx-auto">
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 mb-8">
                        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <FolderPlus size={20} className="text-medical-600"/>
                            إضافة فئة جديدة
                        </h3>
                        <div className="flex gap-3">
                            <input 
                                type="text" 
                                value={catName} 
                                onChange={e => setCatName(e.target.value)}
                                placeholder="أدخل اسم الفئة (مثلاً: مضادات حيوية، مستلزمات جراحة...)"
                                className="flex-1 border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-medical-500 outline-none shadow-sm" 
                            />
                            <button onClick={handleAddCategory} className="bg-slate-800 text-white px-8 rounded-xl font-bold hover:bg-slate-900 shadow-lg flex items-center gap-2">
                                <Plus size={20} /> إضافة
                            </button>
                        </div>
                    </div>

                    <h4 className="font-bold text-slate-700 mb-4 text-lg">الفئات المسجلة ({categories.length})</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {categories.map(cat => (
                            <div key={cat.id} className="p-4 border border-slate-200 rounded-xl flex justify-between items-center bg-white hover:shadow-md transition-shadow group">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                                        <Tag size={20} />
                                    </div>
                                    <span className="font-bold text-slate-700 text-lg">{cat.name}</span>
                                </div>
                                <button onClick={() => { 
                                    if(confirm('هل أنت متأكد من حذف هذه الفئة؟ قد يؤثر ذلك على الأصناف المرتبطة بها.')) { db.deleteCategory(cat.id); refreshData(); } 
                                }} className="text-slate-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition-all">
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        ))}
                    </div>
                    {categories.length === 0 && (
                        <div className="text-center py-10 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                            لا توجد فئات مضافة حالياً
                        </div>
                    )}
                </div>
            </div>
        )}
      </div>

      {/* Modal Form */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-slate-100 transform transition-all scale-100">
                <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                    <h3 className="font-bold text-xl text-slate-800">{editingItem ? 'تعديل بيانات الصنف' : 'تسجيل صنف جديد'}</h3>
                    <button onClick={() => setShowModal(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-white text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors shadow-sm">✕</button>
                </div>
                <form onSubmit={handleSaveItem} className="p-8 space-y-5">
                    <div className="grid grid-cols-2 gap-5">
                        <div>
                            <label className="block text-sm font-bold text-slate-600 mb-2">كود الصنف</label>
                            <input type="text" required value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} className="w-full border-slate-200 border rounded-xl p-3 focus:ring-2 ring-medical-500 outline-none bg-slate-50 focus:bg-white transition-colors" placeholder="Ex: MED-001" />
                        </div>
                         <div>
                            <label className="block text-sm font-bold text-slate-600 mb-2">الفئة</label>
                            <select value={formData.categoryId} onChange={e => setFormData({...formData, categoryId: e.target.value})} className="w-full border-slate-200 border rounded-xl p-3 focus:ring-2 ring-medical-500 outline-none bg-slate-50 focus:bg-white transition-colors">
                                <option value="" disabled>-- اختر الفئة --</option>
                                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            {categories.length === 0 && <p className="text-xs text-red-500 mt-1">يجب إضافة فئات أولاً</p>}
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-600 mb-2">اسم الصنف</label>
                        <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border-slate-200 border rounded-xl p-3 focus:ring-2 ring-medical-500 outline-none bg-slate-50 focus:bg-white transition-colors" placeholder="اسم المنتج الطبي..." />
                    </div>
                    <div className="grid grid-cols-3 gap-5">
                        <div>
                             <label className="block text-sm font-bold text-slate-600 mb-2">الوحدة</label>
                             <input type="text" value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})} className="w-full border-slate-200 border rounded-xl p-3 focus:ring-2 ring-medical-500 outline-none bg-slate-50 focus:bg-white transition-colors" placeholder="علبة/شريط" />
                        </div>
                        <div>
                             <label className="block text-sm font-bold text-slate-600 mb-2">الرصيد</label>
                             <input type="number" min="0" value={formData.quantity} onChange={e => setFormData({...formData, quantity: parseInt(e.target.value)})} className="w-full border-slate-200 border rounded-xl p-3 focus:ring-2 ring-medical-500 outline-none bg-slate-50 focus:bg-white transition-colors" />
                        </div>
                        <div>
                             <label className="block text-sm font-bold text-slate-600 mb-2">الحد الأدنى</label>
                             <input type="number" min="0" value={formData.minLevel} onChange={e => setFormData({...formData, minLevel: parseInt(e.target.value)})} className="w-full border-slate-200 border rounded-xl p-3 focus:ring-2 ring-medical-500 outline-none bg-slate-50 focus:bg-white transition-colors" />
                        </div>
                    </div>
                    <div>
                         <label className="block text-sm font-bold text-slate-600 mb-2">ملاحظات إضافية</label>
                         <textarea rows={3} value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full border-slate-200 border rounded-xl p-3 focus:ring-2 ring-medical-500 outline-none bg-slate-50 focus:bg-white transition-colors"></textarea>
                    </div>
                    <div className="pt-6 flex gap-4">
                        <button type="submit" className="flex-1 bg-medical-600 text-white py-3.5 rounded-xl font-bold hover:bg-medical-700 shadow-lg shadow-medical-200 transition-all text-lg">حفظ البيانات</button>
                        <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-slate-100 text-slate-700 py-3.5 rounded-xl font-bold hover:bg-slate-200 transition-all text-lg">إلغاء</button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;