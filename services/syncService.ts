import { Product, Sale, Expense, Employee, ShopDetails } from '../types';

const KEYS = {
  PRODUCTS: 'easybiz_products',
  SALES: 'easybiz_sales',
  EXPENSES: 'easybiz_expenses',
  EMPLOYEES: 'easybiz_employees',
  SHOP_DETAILS: 'easybiz_shop_details',
};

// Generic getter for arrays
const getData = <T,>(key: string): T[] => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : [];
  } catch (error) {
    console.error(`Error reading array from localStorage key “${key}”:`, error);
    return [];
  }
};

// Generic getter for a single object
const getObject = <T,>(key: string): T | null => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch (error) {
    console.error(`Error reading object from localStorage key “${key}”:`, error);
    return null;
  }
};

// Generic setter for arrays
const saveData = <T,>(key: string, data: T[]) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error writing to localStorage key “${key}”:`, error);
  }
};

// Generic setter for a single object
const saveObject = <T,>(key: string, data: T) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error writing to localStorage key “${key}”:`, error);
  }
};


// Export specific functions for each data type
export const syncService = {
  getProducts: () => getData<Product>(KEYS.PRODUCTS),
  saveProducts: (products: Product[]) => saveData<Product>(KEYS.PRODUCTS, products),

  getSales: () => getData<Sale>(KEYS.SALES),
  saveSales: (sales: Sale[]) => saveData<Sale>(KEYS.SALES, sales),

  getExpenses: () => getData<Expense>(KEYS.EXPENSES),
  saveExpenses: (expenses: Expense[]) => saveData<Expense>(KEYS.EXPENSES, expenses),

  getEmployees: () => getData<Employee>(KEYS.EMPLOYEES),
  saveEmployees: (employees: Employee[]) => saveData<Employee>(KEYS.EMPLOYEES, employees),
  
  getShopDetails: () => getObject<ShopDetails>(KEYS.SHOP_DETAILS),
  saveShopDetails: (details: ShopDetails) => saveObject<ShopDetails>(KEYS.SHOP_DETAILS, details),
};