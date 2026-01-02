/** 
 * DATABASE SERVICE (Simulates Backend using LocalStorage)
 */
const DB = {
    keys: {
        USERS: 'alrazi_users', ITEMS: 'alrazi_items', CATS: 'alrazi_cats', 
        TXS: 'alrazi_txs', LOGS: 'alrazi_logs', CONF: 'alrazi_conf', SESS: 'alrazi_sess'
    },
    init() {
        if(!localStorage.getItem(this.keys.USERS)) {
            localStorage.setItem(this.keys.USERS, JSON.stringify([{username:'user', password:'0000', role:'admin', name:'مدير النظام'}]));
        }
        if(!localStorage.getItem(this.keys.CONF)) {
            localStorage.setItem(this.keys.CONF, JSON.stringify({hospitalName:'مستشفى الرازي التخصصي', subTitle:'نظام إدارة المخزون الطبي'}));
        }
        ['ITEMS', 'CATS', 'TXS', 'LOGS'].forEach(k => {
            if(!localStorage.getItem(this.keys[k])) localStorage.setItem(this.keys[k], '[]');
        });
    },
    get(key) { return JSON.parse(localStorage.getItem(this.keys[key]) || '[]'); },
    set(key, val) { localStorage.setItem(this.keys[key], JSON.stringify(val)); },
    getConfig() { return JSON.parse(localStorage.getItem(this.keys.CONF)); },
    log(action, details, user) {
        const logs = this.get('LOGS');
        logs.unshift({ id: Date.now(), action, details, user, timestamp: new Date().toISOString() });
        this.set('LOGS', logs);
    },
    login(codeOrUser, pass, type) {
        const users = this.get('USERS');
        const user = users.find(u => {
            if(type === 'staff') return u.username === codeOrUser && u.role === 'staff';
            return u.username === codeOrUser && u.password === pass && u.role === 'admin';
        });
        if(user) {
            localStorage.setItem(this.keys.SESS, JSON.stringify(user));
            this.log('تسجيل دخول', `دخول ${user.name}`, user.username);
            return user;
        }
        return null;
    }
};

/**
 * MAIN APPLICATION LOGIC
 */
const App = {
    user: null,
    cart: [],
    reportType: 'inventory',

    init() {
        DB.init();
        this.checkSession();
        this.updateClock();
        setInterval(() => this.updateClock(), 1000);
        this.applyConfig();
        if(window.lucide) lucide.createIcons();
    },

    checkSession() {
        const sess = localStorage.getItem(DB.keys.SESS);
        if(sess) {
            this.user = JSON.parse(sess);
            this.showApp();
        } else {
            this.showLogin();
        }
    },

    applyConfig() {
        const conf = DB.getConfig();
        ['login-hospital-name', 'sidebar-hospital-name', 'report-hospital-name'].forEach(id => {
            const el = document.getElementById(id);
            if(el) el.textContent = conf.hospitalName;
        });
        const sub = document.getElementById('report-subtitle');
        if(sub) sub.textContent = conf.subTitle;
    },

    updateClock() {
        const now = new Date();
        const timeEl = document.getElementById('clock-time');
        const dateEl = document.getElementById('clock-date');
        const repDate = document.getElementById('report-date');
        
        if(timeEl) timeEl.textContent = now.toLocaleTimeString('en-US', {hour12:false, hour:'2-digit', minute:'2-digit'});
        if(dateEl) dateEl.textContent = now.toLocaleDateString('ar-EG', {weekday:'long', year:'numeric', month:'short', day:'numeric'});
        if(repDate) repDate.textContent = now.toLocaleDateString('ar-EG');
    },

    /* --- LOGIN --- */
    showLogin() {
        document.getElementById('login-screen').classList.remove('hidden');
        document.getElementById('app-layout').classList.add('hidden');
    },
    toggleLoginTab(tab) {
        document.getElementById('form-staff').classList.toggle('hidden', tab !== 'staff');
        document.getElementById('form-admin').classList.toggle('hidden', tab !== 'admin');
        document.getElementById('tab-staff').className = tab === 'staff' ? 'flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors text-medical-600 bg-white border-b-2 border-medical-600' : 'flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors text-slate-400 bg-slate-50';
        document.getElementById('tab-admin').className = tab === 'admin' ? 'flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors text-slate-800 bg-white border-b-2 border-slate-800' : 'flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors text-slate-400 bg-slate-50';
        document.getElementById('login-error').classList.add('hidden');
    },
    handleLogin(e, type) {
        e.preventDefault();
        let user;
        if(type === 'staff') {
            const code = document.getElementById('staff-code').value;
            if(!code) return;
            user = DB.login(code, null, 'staff');
        } else {
            const u = document.getElementById('admin-user').value;
            const p = document.getElementById('admin-pass').value;
            user = DB.login(u, p, 'admin');
        }

        if(user) {
            this.user = user;
            this.showApp();
            document.getElementById('form-staff').reset();
            document.getElementById('form-admin').reset();
        } else {
            const err = document.getElementById('login-error');
            err.textContent = 'بيانات الدخول غير صحيحة';
            err.classList.remove('hidden');
        }
    },
    logout() {
        if(this.user) {
            DB.log('تسجيل خروج', `خروج ${this.user.name}`, this.user.username);
        }
        localStorage.removeItem(DB.keys.SESS);
        this.user = null;
        this.showLogin();
    },

    /* --- APP NAVIGATION --- */
    showApp() {
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('app-layout').classList.remove('hidden');
        
        // Set User Info
        document.getElementById('user-name-display').textContent = this.user.name;
        document.getElementById('user-role-display').textContent = this.user.role === 'admin' ? 'مدير' : 'موظف';
        document.getElementById('user-initial').textContent = this.user.name.charAt(0);

        // Admin Links
        const adminLinks = document.getElementById('admin-links');
        if(adminLinks) adminLinks.classList.toggle('hidden', this.user.role !== 'admin');

        this.navigate('dashboard');
    },
    navigate(pageId) {
        // Hide all pages
        document.querySelectorAll('.page-section').forEach(el => el.classList.add('hidden'));
        // Show target
        const target = document.getElementById(`page-${pageId}`);
        if(target) target.classList.remove('hidden');
        
        // Update Sidebar
        document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active-nav'));
        const navLink = document.getElementById(`nav-${pageId}`);
        if(navLink) navLink.classList.add('active-nav');

        // Update Title
        const titles = {
            dashboard: 'لوحة التحكم', inventory: 'إدارة الأصناف', incoming: 'استلام طلبية',
            outgoing: 'صرف منتجات', logs: 'سجل الحركات', reports: 'التقارير', settings: 'الإعدادات'
        };
        const titleEl = document.getElementById('page-title');
        if(titleEl) titleEl.textContent = titles[pageId] || 'النظام';

        // Page Specific Loads
        if(pageId === 'dashboard') this.renderDashboard();
        if(pageId === 'inventory') this.renderInventory();
        if(pageId === 'incoming') this.renderIncoming();
        if(pageId === 'outgoing') this.renderOutgoing();
        if(pageId === 'logs') this.renderLogs();
        if(pageId === 'reports') this.renderReports();
        if(pageId === 'settings') this.renderSettings();
    },

    /* --- DASHBOARD --- */
    renderDashboard() {
        const items = DB.get('ITEMS');
        const txs = DB.get('TXS');
        
        const stats = [
            { label: 'إجمالي الأصناف', val: items.length, color: 'bg-blue-500', icon: 'box' },
            { label: 'نواقص المخزون', val: items.filter(i => i.quantity <= i.minLevel).length, color: 'bg-red-500', icon: 'alert-triangle' },
            { label: 'حركات الاستلام', val: txs.filter(t => t.type === 'IN').length, color: 'bg-emerald-500', icon: 'arrow-down-left' },
            { label: 'حركات الصرف', val: txs.filter(t => t.type === 'OUT').length, color: 'bg-amber-500', icon: 'arrow-up-right' }
        ];

        // Render Cards
        const container = document.querySelector('#page-dashboard .grid');
        if(container) {
            container.innerHTML = stats.map(s => `
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                    <div class="p-4 rounded-xl ${s.color} text-white shadow-md"><i data-lucide="${s.icon}"></i></div>
                    <div><p class="text-slate-500 text-sm font-medium mb-1">${s.label}</p><h3 class="text-2xl font-bold text-slate-800">${s.val}</h3></div>
                </div>
            `).join('');
        }
        
        // Render Recent Table
        const tbody = document.querySelector('#dashboard-tx-table tbody');
        if(tbody) {
            tbody.innerHTML = txs.slice(0, 5).map(tx => {
                const item = items.find(i => i.id === tx.itemId);
                const isIN = tx.type === 'IN';
                return `
                    <tr class="border-t border-slate-100">
                        <td class="p-3"><span class="px-2 py-1 rounded text-xs font-bold ${isIN ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}">${isIN ? 'استلام' : 'صرف'}</span></td>
                        <td class="p-3 font-bold text-slate-700">${item ? item.name : 'محذوف'}</td>
                        <td class="p-3 font-bold" dir="ltr">${tx.quantity}</td>
                        <td class="p-3 text-xs text-slate-400" dir="ltr">${new Date(tx.date).toLocaleTimeString('ar-EG')}</td>
                    </tr>
                `;
            }).join('');
        }
        if(window.lucide) lucide.createIcons();
    },

    /* --- INVENTORY --- */
    renderInventory() {
        const items = DB.get('ITEMS');
        const cats = DB.get('CATS');
        const searchInput = document.getElementById('inv-search');
        const term = searchInput ? searchInput.value.toLowerCase() : '';
        const tbody = document.getElementById('inventory-table-body');
        
        const filtered = items.filter(i => i.name.toLowerCase().includes(term) || i.code.toLowerCase().includes(term));

        if(tbody) {
            tbody.innerHTML = filtered.map(item => {
                const cat = cats.find(c => c.id === item.categoryId)?.name || '-';
                const isLow = item.quantity <= item.minLevel;
                return `
                    <tr class="hover:bg-slate-50 transition-colors border-b border-slate-50 group">
                        <td class="p-5 font-mono text-slate-500 font-bold">${item.code}</td>
                        <td class="p-5 font-bold text-slate-800">${item.name}</td>
                        <td class="p-5"><span class="bg-slate-100 text-slate-600 px-3 py-1 rounded text-xs font-bold border border-slate-200">${cat}</span></td>
                        <td class="p-5 font-bold ${isLow ? 'text-red-600' : 'text-emerald-700'}">${item.quantity} ${item.unit}</td>
                        <td class="p-5 text-slate-500">${item.minLevel}</td>
                        <td class="p-5 flex gap-2 opacity-80 group-hover:opacity-100 no-print">
                            <button onclick="App.openItemModal('${item.id}')" class="p-2 text-blue-600 bg-blue-50 rounded hover:bg-blue-100"><i data-lucide="edit-2" class="w-4 h-4"></i></button>
                            <button onclick="App.deleteItem('${item.id}')" class="p-2 text-red-600 bg-red-50 rounded hover:bg-red-100"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                        </td>
                    </tr>
                `;
            }).join('');
        }
        if(window.lucide) lucide.createIcons();
    },
    openItemModal(id = null) {
        const cats = DB.get('CATS');
        const catSelect = document.getElementById('item-cat');
        catSelect.innerHTML = '<option value="">-- اختر الفئة --</option>' + cats.map(c => `<option value="${c.id}">${c.name}</option>`).join('');

        if(id) {
            const item = DB.get('ITEMS').find(i => i.id === id);
            document.getElementById('item-id').value = item.id;
            document.getElementById('item-code').value = item.code;
            document.getElementById('item-name').value = item.name;
            document.getElementById('item-cat').value = item.categoryId;
            document.getElementById('item-unit').value = item.unit;
            document.getElementById('item-qty').value = item.quantity;
            document.getElementById('item-min').value = item.minLevel;
            document.getElementById('modal-title').textContent = 'تعديل صنف';
        } else {
            const idField = document.getElementById('item-id');
            const codeField = document.getElementById('item-code');
            const nameField = document.getElementById('item-name');
            const catField = document.getElementById('item-cat');
            const qtyField = document.getElementById('item-qty');
            
            if(idField) idField.value = '';
            if(codeField) codeField.value = ''; 
            if(nameField) nameField.value = '';
            if(catField) catField.value = '';
            if(qtyField) qtyField.value = 0;
            document.getElementById('modal-title').textContent = 'إضافة صنف جديد';
        }
        document.getElementById('item-modal').classList.remove('hidden');
    },
    closeItemModal() { document.getElementById('item-modal').classList.add('hidden'); },
    saveItem() {
        const id = document.getElementById('item-id').value;
        const items = DB.get('ITEMS');
        const newItem = {
            id: id || Date.now().toString(),
            code: document.getElementById('item-code').value,
            name: document.getElementById('item-name').value,
            categoryId: document.getElementById('item-cat').value,
            unit: document.getElementById('item-unit').value,
            quantity: parseInt(document.getElementById('item-qty').value),
            minLevel: parseInt(document.getElementById('item-min').value)
        };

        if(!newItem.code || !newItem.name || !newItem.categoryId) return alert('البيانات ناقصة');

        if(id) {
            const idx = items.findIndex(i => i.id === id);
            items[idx] = newItem;
            DB.log('تعديل صنف', `تعديل ${newItem.name}`, this.user.username);
        } else {
            items.push(newItem);
            DB.log('إضافة صنف', `إضافة ${newItem.name}`, this.user.username);
        }
        DB.set('ITEMS', items);
        this.closeItemModal();
        this.renderInventory();
    },
    deleteItem(id) {
        if(!confirm('هل أنت متأكد؟')) return;
        const items = DB.get('ITEMS').filter(i => i.id !== id);
        DB.set('ITEMS', items);
        DB.log('حذف صنف', `حذف ID: ${id}`, this.user.username);
        this.renderInventory();
    },
    addCategoryPrompt() {
        const name = prompt('اسم الفئة الجديدة:');
        if(name) {
            const cats = DB.get('CATS');
            cats.push({ id: Date.now().toString(), name });
            DB.set('CATS', cats);
            this.openItemModal(document.getElementById('item-id').value); // Refresh Select
        }
    },

    /* --- TRANSACTIONS --- */
    renderIncoming() {
        const items = DB.get('ITEMS');
        const select = document.getElementById('inc-item-select');
        if(select) {
            select.innerHTML = '<option value="">اختر...</option>' + items.map(i => `<option value="${i.id}">${i.name}</option>`).join('');
        }
        this.cart = [];
        this.renderCart();
    },
    renderOutgoing() {
        const items = DB.get('ITEMS');
        const select = document.getElementById('out-item-select');
        if(select) {
            select.innerHTML = '<option value="">اختر...</option>' + items.filter(i=>i.quantity>0).map(i => `<option value="${i.id}">${i.name} (${i.quantity})</option>`).join('');
        }
    },
    updateStockHint() {
        const id = document.getElementById('out-item-select').value;
        const item = DB.get('ITEMS').find(i => i.id === id);
        const hint = document.getElementById('out-stock-hint');
        if(hint) hint.textContent = item ? item.quantity : '-';
    },
    addToCart(type) {
        const itemId = document.getElementById('inc-item-select').value;
        const qty = parseInt(document.getElementById('inc-qty').value);
        const items = DB.get('ITEMS');
        const item = items.find(i => i.id === itemId);

        if(item && qty > 0) {
            this.cart.push({ item, qty });
            this.renderCart();
            document.getElementById('inc-qty').value = '';
        }
    },
    renderCart() {
        const div = document.getElementById('inc-cart-list');
        if(div) {
            div.innerHTML = this.cart.map(c => `
                <div class="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
                    <div><p class="font-bold text-slate-700">${c.item.name}</p></div>
                    <div class="font-bold text-emerald-600">+${c.qty}</div>
                </div>
            `).join('');
        }
    },
    submitTransaction(type) {
        const items = DB.get('ITEMS');
        const txs = DB.get('TXS');
        let success = false;

        if(type === 'IN') {
            const supp = document.getElementById('inc-supplier').value;
            if(!supp || this.cart.length === 0) return alert('أكمل البيانات');
            
            this.cart.forEach(c => {
                const idx = items.findIndex(i => i.id === c.item.id);
                items[idx].quantity += c.qty;
                txs.unshift({ id: Date.now().toString(), type: 'IN', itemId: c.item.id, quantity: c.qty, recipientOrSupplier: supp, date: new Date().toISOString(), user: this.user.name });
            });
            success = true;
        } else {
            const dept = document.getElementById('out-dept').value;
            const itemId = document.getElementById('out-item-select').value;
            const qty = parseInt(document.getElementById('out-qty').value);
            const itemIdx = items.findIndex(i => i.id === itemId);

            if(!dept || !itemId || qty <= 0) return alert('البيانات ناقصة');
            if(items[itemIdx].quantity < qty) return alert('الرصيد لا يكفي');

            items[itemIdx].quantity -= qty;
            txs.unshift({ id: Date.now().toString(), type: 'OUT', itemId, quantity: qty, recipientOrSupplier: dept, date: new Date().toISOString(), user: this.user.name });
            success = true;
        }

        if(success) {
            DB.set('ITEMS', items);
            DB.set('TXS', txs);
            alert('تم الحفظ بنجاح');
            this.navigate('dashboard');
        }
    },

    /* --- LOGS --- */
    renderLogs() {
        const logs = DB.get('LOGS');
        const tbody = document.getElementById('logs-table-body');
        if(tbody) {
            tbody.innerHTML = logs.map(l => `
                <tr class="hover:bg-slate-50">
                    <td class="p-4 font-mono text-slate-500 text-xs" dir="ltr">${new Date(l.timestamp).toLocaleString('ar-EG')}</td>
                    <td class="p-4 font-bold text-slate-700">${l.action}</td>
                    <td class="p-4 text-slate-600">${l.details}</td>
                    <td class="p-4"><span class="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs border border-slate-200">${l.user}</span></td>
                </tr>
            `).join('');
        }
    },

    /* --- REPORTS --- */
    setReportType(type) {
        this.reportType = type;
        document.getElementById('btn-rep-inv').className = type === 'inventory' ? 'px-6 py-2 rounded-lg font-bold text-medical-700 bg-slate-100' : 'px-6 py-2 rounded-lg font-bold text-slate-500';
        document.getElementById('btn-rep-tx').className = type === 'transactions' ? 'px-6 py-2 rounded-lg font-bold text-medical-700 bg-slate-100' : 'px-6 py-2 rounded-lg font-bold text-slate-500';
        this.renderReports();
    },
    renderReports() {
        const thead = document.getElementById('report-thead');
        const tbody = document.getElementById('report-tbody');
        
        if(this.reportType === 'inventory') {
            const items = DB.get('ITEMS');
            const cats = DB.get('CATS');
            if(thead) thead.innerHTML = '<tr><th class="p-4">الكود</th><th class="p-4">الصنف</th><th class="p-4">الفئة</th><th class="p-4">الكمية</th><th class="p-4">الحد الأدنى</th></tr>';
            if(tbody) tbody.innerHTML = items.map(i => {
                const cat = cats.find(c => c.id === i.categoryId)?.name || '';
                return `<tr class="border-b border-slate-50"><td class="p-3 font-mono">${i.code}</td><td class="p-3 font-bold">${i.name}</td><td class="p-3">${cat}</td><td class="p-3 font-bold">${i.quantity} ${i.unit}</td><td class="p-3">${i.minLevel}</td></tr>`;
            }).join('');
        } else {
            const txs = DB.get('TXS');
            const items = DB.get('ITEMS');
            if(thead) thead.innerHTML = '<tr><th class="p-4">الوقت</th><th class="p-4">النوع</th><th class="p-4">الصنف</th><th class="p-4">الكمية</th><th class="p-4">المستلم/المورد</th><th class="p-4">المستخدم</th></tr>';
            if(tbody) tbody.innerHTML = txs.map(t => {
                const i = items.find(x => x.id === t.itemId)?.name || 'محذوف';
                return `<tr class="border-b border-slate-50"><td class="p-3 text-xs font-mono" dir="ltr">${new Date(t.date).toLocaleString('en-GB')}</td><td class="p-3"><span class="${t.type==='IN'?'text-emerald-600':'text-amber-600'} font-bold">${t.type==='IN'?'استلام':'صرف'}</span></td><td class="p-3 font-bold">${i}</td><td class="p-3 font-bold">${t.quantity}</td><td class="p-3">${t.recipientOrSupplier}</td><td class="p-3 text-xs">${t.user}</td></tr>`;
            }).join('');
        }
    },

    /* --- SETTINGS --- */
    renderSettings() {
        const conf = DB.getConfig();
        const hospName = document.getElementById('set-hosp-name');
        const subTitle = document.getElementById('set-subtitle');
        if(hospName) hospName.value = conf.hospitalName;
        if(subTitle) subTitle.value = conf.subTitle;
        this.renderStaffList();
    },
    saveSettings() {
        const newConf = {
            hospitalName: document.getElementById('set-hosp-name').value,
            subTitle: document.getElementById('set-subtitle').value
        };
        DB.set('CONF', newConf);
        alert('تم الحفظ');
        location.reload();
    },
    renderStaffList() {
        const users = DB.get('USERS').filter(u => u.role === 'staff');
        const listDiv = document.getElementById('staff-list');
        if(listDiv) {
            listDiv.innerHTML = users.map(u => `
                <div class="p-4 border border-slate-200 rounded-xl flex justify-between items-center bg-white">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500">${u.name.charAt(0)}</div>
                        <div><p class="font-bold text-slate-800">${u.name}</p><p class="text-xs text-slate-500 font-mono">CODE: ${u.username}</p></div>
                    </div>
                    <button onclick="App.deleteStaff('${u.username}')" class="text-red-500 hover:bg-red-50 p-2 rounded"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                </div>
            `).join('');
            if(window.lucide) lucide.createIcons();
        }
    },
    addStaff() {
        const nameEl = document.getElementById('new-staff-name');
        const codeEl = document.getElementById('new-staff-code');
        const name = nameEl.value;
        const code = codeEl.value;
        if(!name || !code) return alert('البيانات ناقصة');
        
        const users = DB.get('USERS');
        if(users.some(u => u.username === code)) return alert('الكود مستخدم');
        
        users.push({ username: code, name, role: 'staff', password: '' });
        DB.set('USERS', users);
        DB.log('إضافة موظف', `إضافة ${name}`, this.user.username);
        nameEl.value = '';
        codeEl.value = '';
        this.renderStaffList();
    },
    deleteStaff(code) {
        if(!confirm('حذف الموظف؟')) return;
        const users = DB.get('USERS').filter(u => u.username !== code);
        DB.set('USERS', users);
        this.renderStaffList();
    }
};

// Expose to window to be accessible from inline HTML handlers
window.DB = DB;
window.App = App;

// Start App when DOM is ready
window.addEventListener('DOMContentLoaded', () => App.init());