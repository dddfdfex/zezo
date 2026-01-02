import { Item, Category, Transaction, User, Log, Notification, SystemConfig } from '../types';

// Keys for LocalStorage
const KEYS = {
  USERS: 'alrazi_users',
  ITEMS: 'alrazi_items',
  CATEGORIES: 'alrazi_categories',
  TRANSACTIONS: 'alrazi_transactions',
  LOGS: 'alrazi_logs',
  NOTIFICATIONS: 'alrazi_notifications',
  SESSION: 'alrazi_session',
  CONFIG: 'alrazi_config'
};

// Initial Data
const DEFAULT_USER: User = { username: 'user', password: '0000', role: 'admin', name: 'مدير النظام' };
const DEFAULT_CONFIG: SystemConfig = { hospitalName: 'مستشفى الرازي التخصصي', subTitle: 'نظام إدارة المخزون الطبي' };

// Helper to generate ID
const generateId = () => Math.random().toString(36).substr(2, 9);

class DatabaseService {
  constructor() {
    this.init();
  }

  private init() {
    if (!localStorage.getItem(KEYS.USERS)) {
      localStorage.setItem(KEYS.USERS, JSON.stringify([DEFAULT_USER]));
    }
    if (!localStorage.getItem(KEYS.ITEMS)) localStorage.setItem(KEYS.ITEMS, JSON.stringify([]));
    if (!localStorage.getItem(KEYS.CATEGORIES)) localStorage.setItem(KEYS.CATEGORIES, JSON.stringify([]));
    if (!localStorage.getItem(KEYS.TRANSACTIONS)) localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify([]));
    if (!localStorage.getItem(KEYS.LOGS)) localStorage.setItem(KEYS.LOGS, JSON.stringify([]));
    if (!localStorage.getItem(KEYS.NOTIFICATIONS)) localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify([]));
    if (!localStorage.getItem(KEYS.CONFIG)) localStorage.setItem(KEYS.CONFIG, JSON.stringify(DEFAULT_CONFIG));
  }

  // --- Config ---
  getConfig(): SystemConfig {
    return JSON.parse(localStorage.getItem(KEYS.CONFIG) || JSON.stringify(DEFAULT_CONFIG));
  }

  saveConfig(config: SystemConfig): void {
    localStorage.setItem(KEYS.CONFIG, JSON.stringify(config));
    this.logAction('تحديث النظام', 'تم تحديث بيانات المؤسسة', this.getCurrentUser()?.username || 'System');
  }

  // --- Auth & Users ---
  
  // Get all users (Admins and Staff)
  getAllUsers(): User[] {
      return JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
  }

  // Get only Staff
  getStaff(): User[] {
      return this.getAllUsers().filter(u => u.role === 'staff');
  }

  // Admin Login
  login(username: string, pass: string): User | null {
    const users = this.getAllUsers();
    const user = users.find(u => u.username === username && u.password === pass && u.role === 'admin');
    if (user) {
      this.createSession(user);
      return user;
    }
    return null;
  }

  // Staff Login (Code Only)
  loginStaff(code: string): User | null {
      const users = this.getAllUsers();
      // We treat 'username' as the Code for staff
      const user = users.find(u => u.username === code && u.role === 'staff');
      if (user) {
          this.createSession(user);
          return user;
      }
      return null;
  }

  private createSession(user: User) {
      localStorage.setItem(KEYS.SESSION, JSON.stringify(user));
      this.logAction('تسجيل دخول', `تسجيل دخول: ${user.name} (${user.role === 'admin' ? 'مدير' : 'موظف'})`, user.username);
  }

  getCurrentUser(): User | null {
    const session = localStorage.getItem(KEYS.SESSION);
    return session ? JSON.parse(session) : null;
  }

  logout() {
    const user = this.getCurrentUser();
    if(user) this.logAction('تسجيل خروج', `المستخدم ${user.name} سجل الخروج`, user.username);
    localStorage.removeItem(KEYS.SESSION);
  }

  // Admin Update
  updateUser(username: string, newPass: string, newName: string): boolean {
    const users = this.getAllUsers();
    const index = users.findIndex(u => u.role === 'admin'); // Assuming single admin for now or updating current context
    
    if (index >= 0) {
        users[index].username = username;
        users[index].password = newPass;
        users[index].name = newName;
        localStorage.setItem(KEYS.USERS, JSON.stringify(users));
        
        // Update session if logged in
        const current = this.getCurrentUser();
        if(current && current.role === 'admin') {
            current.username = username;
            current.name = newName;
            localStorage.setItem(KEYS.SESSION, JSON.stringify(current));
        }
        
        this.logAction('تحديث حساب', `تم تغيير بيانات المدير إلى ${newName}`, username);
        return true;
    }
    return false;
  }

  // Staff Management
  saveStaff(name: string, code: string): { success: boolean, message: string } {
      const users = this.getAllUsers();
      
      // Check if code exists
      if (users.some(u => u.username === code)) {
          return { success: false, message: 'هذا الكود مستخدم بالفعل لموظف آخر أو للمدير' };
      }

      const newStaff: User = {
          username: code, // Code is stored as username
          name: name,
          role: 'staff',
          password: '' // Staff don't need password in this system
      };

      users.push(newStaff);
      localStorage.setItem(KEYS.USERS, JSON.stringify(users));
      this.logAction('إضافة موظف', `تم إضافة الموظف: ${name} (كود: ${code})`, this.getCurrentUser()?.username || 'System');
      return { success: true, message: 'تم إضافة الموظف بنجاح' };
  }

  deleteStaff(code: string): void {
      let users = this.getAllUsers();
      users = users.filter(u => u.username !== code);
      localStorage.setItem(KEYS.USERS, JSON.stringify(users));
      this.logAction('حذف موظف', `تم حذف الموظف كود: ${code}`, this.getCurrentUser()?.username || 'System');
  }

  // --- Generic Getters ---
  getItems(): Item[] { return JSON.parse(localStorage.getItem(KEYS.ITEMS) || '[]'); }
  getCategories(): Category[] { return JSON.parse(localStorage.getItem(KEYS.CATEGORIES) || '[]'); }
  getTransactions(): Transaction[] { return JSON.parse(localStorage.getItem(KEYS.TRANSACTIONS) || '[]'); }
  getLogs(): Log[] { return JSON.parse(localStorage.getItem(KEYS.LOGS) || '[]'); }
  getNotifications(): Notification[] { return JSON.parse(localStorage.getItem(KEYS.NOTIFICATIONS) || '[]'); }

  // --- Items ---
  saveItem(item: Item): void {
    const items = this.getItems();
    const existingIndex = items.findIndex(i => i.id === item.id);
    const user = this.getCurrentUser()?.username || 'System';
    
    if (existingIndex >= 0) {
      items[existingIndex] = item;
      this.logAction('تعديل صنف', `تم تعديل بيانات الصنف: ${item.name}`, user);
    } else {
      item.id = generateId();
      items.push(item);
      this.logAction('إضافة صنف', `تم إضافة صنف جديد: ${item.name}`, user);
    }
    localStorage.setItem(KEYS.ITEMS, JSON.stringify(items));
    this.checkLowStock(item);
  }

  deleteItem(id: string): void {
    const items = this.getItems().filter(i => i.id !== id);
    localStorage.setItem(KEYS.ITEMS, JSON.stringify(items));
    this.logAction('حذف صنف', `تم حذف الصنف ID: ${id}`, this.getCurrentUser()?.username || 'System');
  }

  // --- Categories ---
  saveCategory(cat: Category): void {
    const cats = this.getCategories();
    const idx = cats.findIndex(c => c.id === cat.id);
    if (idx >= 0) cats[idx] = cat;
    else {
      cat.id = generateId();
      cats.push(cat);
    }
    localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(cats));
  }

  deleteCategory(id: string): void {
    const cats = this.getCategories().filter(c => c.id !== id);
    localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(cats));
  }

  // --- Transactions ---
  addTransaction(tx: Omit<Transaction, 'id' | 'date' | 'user'>): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    const items = this.getItems();
    const itemIndex = items.findIndex(i => i.id === tx.itemId);
    if (itemIndex === -1) return false;

    const item = items[itemIndex];
    
    // Logic check
    if (tx.type === 'OUT' && item.quantity < tx.quantity) {
      return false; // Not enough stock
    }

    // Update stock
    if (tx.type === 'IN') {
      item.quantity += tx.quantity;
    } else {
      item.quantity -= tx.quantity;
    }
    items[itemIndex] = item;
    localStorage.setItem(KEYS.ITEMS, JSON.stringify(items));

    // Save Tx
    const newTx: Transaction = {
      ...tx,
      id: generateId(),
      date: new Date().toISOString(),
      user: user.name
    };
    const txs = this.getTransactions();
    txs.unshift(newTx); // Newest first
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(txs));

    // Log
    const actionType = tx.type === 'IN' ? 'استلام طلبية' : 'صرف مواد';
    this.logAction(actionType, `${actionType} - صنف: ${item.name}، كمية: ${tx.quantity}`, user.username);
    
    // Check Notification
    if (tx.type === 'IN') {
        this.addNotification('استلام جديد', `تم استلام ${tx.quantity} من ${item.name}`, 'success');
    } else {
        this.addNotification('صرف مواد', `تم صرف ${tx.quantity} من ${item.name}`, 'info');
    }
    this.checkLowStock(item);

    return true;
  }

  // --- Notifications & Logs ---
  private logAction(action: string, details: string, user: string) {
    const logs = this.getLogs();
    logs.unshift({
      id: generateId(),
      action,
      details,
      user,
      timestamp: new Date().toISOString()
    });
    localStorage.setItem(KEYS.LOGS, JSON.stringify(logs));
  }

  private addNotification(title: string, message: string, type: 'info' | 'warning' | 'success') {
    const notifs = this.getNotifications();
    notifs.unshift({
      id: generateId(),
      title,
      message,
      type,
      read: false,
      date: new Date().toISOString()
    });
    localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(notifs));
  }

  private checkLowStock(item: Item) {
    if (item.quantity <= item.minLevel) {
      this.addNotification(
        'تنبيه انخفاض مخزون',
        `لقد وصل الصنف "${item.name}" إلى الحد الأدنى (${item.quantity} ${item.unit})`,
        'warning'
      );
    }
  }
  
  clearNotifications() {
      localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify([]));
  }
}

export const db = new DatabaseService();