export enum UserRole {
  ADMIN = 'ADMIN',
  CASHIER = 'CASHIER',
}

export enum View {
  LOGIN = 'LOGIN',
  DASHBOARD = 'DASHBOARD',
  INVENTORY = 'INVENTORY',
  POS = 'POS',
}

export interface Medicine {
  id: string;
  name: string;
  description?: string;
  buyPrice: number;
  sellPrice: number;
  stock: number;
  expiryDate: string;
  category: string;
}

export interface CartItem extends Medicine {
  quantity: number;
}

export interface Transaction {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  cashierId: string;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isLoading?: boolean;
}