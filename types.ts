export enum PaymentMethod {
  CASH = 'Cash',
  CARD = 'Card',
  MOBILE_MONEY = 'Mobile Money',
  CREDIT = 'Credit',
}

export interface Product {
  id: string;
  name:string;
  quantity: number;
  lowStockAlert: number;
  costPrice: number;
  sellingPrice: number;
  productCode?: string;
  expiryDate?: string;
  imageUrl?: string;
}

export interface CartItem {
  productId: string;
  name: string;
  quantity: number;
  sellingPrice: number;
}

export interface Sale {
  id: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  customerName?: string;
  customerPhone?: string;
  customerLocation?: string;
  timestamp: string; // ISO string format
}

export interface Expense {
  id: string;
  description: string;
  category: string;
  amount: number;
  timestamp: string; // ISO string format
}

export enum Role {
  DIRECTOR = 'Director',
  MANAGER = 'Manager',
  CASHIER = 'Cashier',
  SALES_ASSOCIATE = 'Sales Associate',
}

export interface Employee {
  id: string;
  name: string;
  role: Role;
  username: string;
  password: string;
  contact: string;
}

export interface ShopDetails {
  shopName: string;
  location: string;
  contact: string;
  logo?: string; // base64 string
}