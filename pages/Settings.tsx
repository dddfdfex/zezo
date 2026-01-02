import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { User } from '../types';
import { Save, Building, Lock, User as UserIcon, RefreshCw, Users, UserPlus, Trash2 } from 'lucide-react';

const Settings = () => {
  // System Config State
  const [config, setConfig] = useState(db.getConfig());
  
  // User Auth State
  const [currentUser] = useState(db.getCurrentUser());
  const [username, setUsername] = useState(currentUser?.username || '');
  const [name, setName] = useState(currentUser?.name || '');
  const [password, setPassword] = useState('');

  // Staff Management State
  const [staffList, setStaffList] = useState<User[]>([]);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffCode, setNewStaffCode] = useState('');

  useEffect(() => {
      refreshStaff();
  }, []);

  const refreshStaff = () => {
      setStaffList(db.getStaff());
  }
  
  const handleSaveConfig = () => {
    db.saveConfig(config);
    alert('تم حفظ إعدادات النظام بنجاح! سيتم إعادة تحميل الصفحة لتطبيق التغييرات.');
    window.location.reload();
  };

  const handleUpdateUser = () => {
    if(!username || !password || !name) {
        alert('يرجى ملء جميع حقول بيانات الدخول');
        return;
    }
    const success = db.updateUser(username, password, name);
    if(success) {
        alert('تم تحديث بيانات الدخول بنجاح. يرجى استخدام البيانات الجديدة عند تسجيل الدخول القادم.');
    } else {
        alert('حدث خطأ أثناء التحديث');
    }
  };

  const handleAddStaff = () => {
      if(!newStaffName || !newStaffCode) return;
      
      const result = db.saveStaff(newStaffName, newStaffCode);
      if(result.success) {
          setNewStaffName('');
          setNewStaffCode('');
          refreshStaff();
          alert(result.message);
      } else {
          alert(result.message);
      }
  };

  const handleDeleteStaff = (code: string) => {
      if(confirm('هل أنت متأكد من حذف هذا الموظف؟ لن يتمكن من تسجيل الدخول بعد الآن.')) {
          db.deleteStaff(code);
          refreshStaff();
      }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-10">
        
        {/* System Settings */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
                <Building className="text-medical-600" />
                <h3 className="font-bold text-lg text-slate-800">بيانات المؤسسة والنظام</h3>
            </div>
            <div className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-600 mb-2">اسم المستشفى / المؤسسة</label>
                        <input 
                            type="text" 
                            value={config.hospitalName}
                            onChange={(e) => setConfig({...config, hospitalName: e.target.value})}
                            className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 ring-medical-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-600 mb-2">الوصف الفرعي (يظهر أسفل الاسم)</label>
                        <input 
                            type="text" 
                            value={config.subTitle}
                            onChange={(e) => setConfig({...config, subTitle: e.target.value})}
                            className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 ring-medical-500 outline-none"
                        />
                    </div>
                </div>
                <div className="flex justify-end">
                    <button 
                        onClick={handleSaveConfig}
                        className="bg-medical-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-medical-700 shadow-lg flex items-center gap-2">
                        <Save size={20} /> حفظ التغييرات
                    </button>
                </div>
            </div>
        </div>

        {/* Staff Management */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
             <div className="p-6 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
                <Users className="text-blue-600" />
                <h3 className="font-bold text-lg text-slate-800">إدارة الموظفين (تسجيل الدخول بالأكواد)</h3>
            </div>
            <div className="p-8">
                {/* Add New Staff */}
                <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 mb-8">
                    <h4 className="font-bold text-blue-900 mb-4 flex items-center gap-2">
                        <UserPlus size={20} /> إضافة موظف جديد
                    </h4>
                    <div className="flex flex-col md:flex-row gap-4 items-end">
                        <div className="flex-1 w-full">
                            <label className="block text-sm font-bold text-slate-600 mb-2">اسم الموظف</label>
                            <input 
                                type="text" 
                                value={newStaffName}
                                onChange={(e) => setNewStaffName(e.target.value)}
                                placeholder="الاسم الظاهر في النظام"
                                className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 ring-blue-500 outline-none"
                            />
                        </div>
                        <div className="w-full md:w-48">
                            <label className="block text-sm font-bold text-slate-600 mb-2">كود الدخول (فريد)</label>
                            <input 
                                type="text" 
                                value={newStaffCode}
                                onChange={(e) => setNewStaffCode(e.target.value)}
                                placeholder="مثال: 1001"
                                className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 ring-blue-500 outline-none text-center font-bold tracking-widest"
                            />
                        </div>
                        <button 
                            onClick={handleAddStaff}
                            disabled={!newStaffName || !newStaffCode}
                            className="w-full md:w-auto bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">
                            إضافة
                        </button>
                    </div>
                </div>

                {/* Staff List */}
                <div>
                    <h4 className="font-bold text-slate-700 mb-4">قائمة الموظفين المسجلين ({staffList.length})</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {staffList.map(staff => (
                            <div key={staff.username} className="p-4 border border-slate-200 rounded-xl flex justify-between items-center bg-white hover:shadow-md transition-all group">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500">
                                        {staff.name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-800">{staff.name}</p>
                                        <p className="text-xs text-slate-500 font-mono">CODE: {staff.username}</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => handleDeleteStaff(staff.username)}
                                    className="p-2 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        ))}
                        {staffList.length === 0 && (
                            <div className="col-span-full p-8 text-center text-slate-400 border border-dashed border-slate-300 rounded-xl">
                                لا يوجد موظفين مسجلين حالياً.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>

        {/* Auth Settings */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
             <div className="p-6 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
                <Lock className="text-amber-600" />
                <h3 className="font-bold text-lg text-slate-800">إعدادات حساب المدير (Admin)</h3>
            </div>
            <div className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-600 mb-2">اسم المدير الكامل</label>
                        <input 
                            type="text" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 ring-amber-500 outline-none"
                        />
                    </div>
                    <div className="hidden md:block"></div>
                    
                    <div>
                        <label className="block text-sm font-bold text-slate-600 mb-2">اسم المستخدم للدخول</label>
                        <input 
                            type="text" 
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 ring-amber-500 outline-none text-left"
                            dir="ltr"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-600 mb-2">كلمة المرور الجديدة</label>
                        <input 
                            type="text" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="اكتب كلمة المرور الجديدة"
                            className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 ring-amber-500 outline-none text-left"
                            dir="ltr"
                        />
                    </div>
                </div>
                <div className="flex justify-end">
                    <button 
                        onClick={handleUpdateUser}
                        className="bg-slate-800 text-white px-6 py-3 rounded-xl font-bold hover:bg-slate-900 shadow-lg flex items-center gap-2">
                        <RefreshCw size={20} /> تحديث بيانات المدير
                    </button>
                </div>
            </div>
        </div>
    </div>
  );
};

export default Settings;