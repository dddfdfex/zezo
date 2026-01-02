export interface User {
  username: string;
  password?: string; // Only used for verification, usually hashed in real apps
  role: 'admin' | 'staff';
  name: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface Item {
  id: string;
  code: string;
  name: string;
  categoryId: string;
  unit: string;
  quantity: number;
  minLevel: number;
  notes?: string;
}

export type TransactionType = 'IN' | 'OUT';

export interface Transaction {
  id: string;
  type: TransactionType;
  itemId: string;
  quantity: number;
  date: string; // ISO String
  recipientOrSupplier: string; // Name of Supplier (IN) or Department (OUT)
  orderNumber?: string; // For IN
  notes?: string;
  user: string;
}

export interface Log {
  id: string;
  action: string;
  details: string;
  user: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'warning' | 'info' | 'success';
  read: boolean;
  date: string;
}

export interface SystemConfig {
  hospitalName: string;
  subTitle: string;
}