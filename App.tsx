import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { HomeIcon, ShoppingCartIcon, ArchiveIcon, ChartBarIcon, UserCircleIcon, BellIcon, CloudIcon, WifiSlashIcon } from './components/Icons';
import Dashboard from './components/Dashboard';
import Sales from './components/Sales';
import Shop from './components/Shop';
import Reports from './components/Reports';
import Profile from './components/Profile';
import Login from './components/Login';
import SplashScreen from './components/SplashScreen';
import SetupWizard from './components/SetupWizard';
import RoleSelectionScreen from './components/RoleSelectionScreen';
import { Product, Sale, Expense, Employee, ShopDetails } from './types';
import { syncService } from './services/syncService';

type View = 'DASHBOARD' | 'SALES' | 'SHOP' | 'REPORTS' | 'PROFILE';
export type ShopTab = 'INVENTORY' | 'TEAM' | 'AUDIT';
type SyncStatus = 'synced' | 'syncing' | 'offline';
type UserType = 'director' | 'employee';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('DASHBOARD');
  const [initialShopTab, setInitialShopTab] = useState<ShopTab>('INVENTORY');
  const [currentUser, setCurrentUser] = useState<Employee | null>(null);
  const [shopDetails, setShopDetails] = useState<ShopDetails | null>(null);
  
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isHidingSplash, setIsHidingSplash] = useState(false);
  const [shopIsSetup, setShopIsSetup] = useState<boolean | null>(null);
  const [userType, setUserType] = useState<UserType | null>(null);
  
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('synced');

  const [isLowStockOpen, setIsLowStockOpen] = useState(false);
  const [lastViewedLowStockCount, setLastViewedLowStockCount] = useState(0);

  const loadDataFromSyncService = useCallback(() => {
    const details = syncService.getShopDetails();
    if (details) {
      setShopDetails(details);
      setProducts(syncService.getProducts());
      setSales(syncService.getSales());
      setExpenses(syncService.getExpenses());
      setEmployees(syncService.getEmployees());
      setShopIsSetup(true);
    } else {
      setShopIsSetup(false);
    }
  }, []);

  useEffect(() => {
    // Splash screen simulation & initial data load
    const splashTimer = setTimeout(() => {
      loadDataFromSyncService();
      const hideTimer = setTimeout(() => {
        setIsHidingSplash(true);
        const loadTimer = setTimeout(() => setIsLoading(false), 500); // Wait for fade-out animation
        return () => clearTimeout(loadTimer);
      }, 500);
      return () => clearTimeout(hideTimer);
    }, 1500);

    // Event listeners for real-time sync
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key?.startsWith('easybiz_')) {
          loadDataFromSyncService();
      }
    };
    window.addEventListener('storage', handleStorageChange);

    return () => {
      clearTimeout(splashTimer);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [loadDataFromSyncService]);

  useEffect(() => {
    setSyncStatus(isOnline ? 'synced' : 'offline');
  }, [isOnline]);

  const createSyncedSetter = <T,>(
    stateSetter: React.Dispatch<React.SetStateAction<T[]>>,
    saveFunction: (data: T[]) => void
  ): React.Dispatch<React.SetStateAction<T[]>> => {
    return (valueOrFn) => {
      setSyncStatus('syncing');
      stateSetter(currentValue => {
        // Type guard to correctly handle function-based state updates
        const isFunction = (fn: any): fn is (prevState: T[]) => T[] => typeof fn === 'function';
        const newValue = isFunction(valueOrFn) ? valueOrFn(currentValue) : valueOrFn;
        saveFunction(newValue);
        return newValue;
      });
      setTimeout(() => setSyncStatus(isOnline ? 'synced' : 'offline'), 600);
    };
  };

  const setSyncedProducts = createSyncedSetter(setProducts, syncService.saveProducts);
  const setSyncedSales = createSyncedSetter(setSales, syncService.saveSales);
  const setSyncedExpenses = createSyncedSetter(setExpenses, syncService.saveExpenses);
  const setSyncedEmployees = createSyncedSetter(setEmployees, syncService.saveEmployees);

  const handleAddSale = (sale: Sale) => {
    setSyncedSales(prev => [sale, ...prev]);
  };

  const lowStockProducts = useMemo(() => products.filter(p => p.quantity <= p.lowStockAlert), [products]);
  useEffect(() => { if (lowStockProducts.length === 0) setLastViewedLowStockCount(0); }, [lowStockProducts.length]);

  const handleNavigation = (view: View, tab?: ShopTab) => {
    if (view === 'SHOP' && tab) setInitialShopTab(tab);
    setCurrentView(view);
  };

  const handleLogin = (username: string, password: string): boolean => {
    const user = employees.find(e => e.username.toLowerCase() === username.toLowerCase() && e.password === password);
    if (user) {
      setCurrentUser(user);
      setCurrentView('DASHBOARD');
      return true;
    }
    return false;
  };
  
  const handleLogout = () => {
      setCurrentUser(null);
      // DO NOT reset userType here. The app should always go to the login screen after logout.
  }
  
  const handleSetupComplete = (director: Employee, details: ShopDetails) => {
    syncService.saveEmployees([director]);
    syncService.saveShopDetails(details);
    setEmployees([director]);
    setShopDetails(details);
    setCurrentUser(director);
    setShopIsSetup(true);
  };

  const handleBackToRoleSelection = () => {
      setUserType(null);
  }

  const renderView = () => {
    if (!currentUser) return null;
    switch (currentView) {
      case 'DASHBOARD': return <Dashboard sales={sales} onNavigate={handleNavigation} currentUser={currentUser} />;
      case 'SALES': return <Sales products={products} setProducts={setSyncedProducts} addSale={handleAddSale} />;
      case 'SHOP': return <Shop products={products} setProducts={setSyncedProducts} employees={employees} setEmployees={setSyncedEmployees} initialTab={initialShopTab} currentUser={currentUser} sales={sales} />;
      case 'REPORTS': return <Reports sales={sales} expenses={expenses} setExpenses={setSyncedExpenses} products={products} employees={employees} currentUser={currentUser} />;
      case 'PROFILE': return <Profile currentUser={currentUser} onLogout={handleLogout} />;
      default: return <Dashboard sales={sales} onNavigate={handleNavigation} currentUser={currentUser} />;
    }
  };

  const NavItem: React.FC<{ view: View; label: string; icon: React.ReactNode }> = ({ view, label, icon }) => (
    <button onClick={() => setCurrentView(view)} className={`flex flex-col items-center justify-center w-full pt-2 pb-1 transition-colors duration-200 ${currentView === view ? 'text-accent' : 'text-gray-300 hover:text-white'}`}>
      {icon}
      <span className="text-xs mt-1">{label}</span>
    </button>
  );

  const SyncStatusIndicator: React.FC = () => {
    switch (syncStatus) {
      case 'offline': return <div className="flex items-center space-x-2 text-yellow-300"><WifiSlashIcon className="w-5 h-5" /><span className="text-xs font-semibold">Offline</span></div>;
      case 'syncing': return <div className="flex items-center space-x-2 text-white animate-pulse"><CloudIcon className="w-5 h-5" /><span className="text-xs font-semibold">Syncing...</span></div>;
      default: return <div className="flex items-center space-x-2 text-green-300"><CloudIcon className="w-5 h-5" /><span className="text-xs font-semibold">Synced</span></div>;
    }
  };

  // 1. Show Splash Screen while loading initial data.
  if (isLoading || shopIsSetup === null) {
      return <SplashScreen isHiding={isHidingSplash} />;
  }

  // 2. If shop is NOT set up, begin the first-time wizard.
  if (!shopIsSetup) {
    if (!userType) {
        return <RoleSelectionScreen onSelect={setUserType} />;
    }
    if (userType === 'director') {
        return <SetupWizard onSetupComplete={handleSetupComplete} onBack={handleBackToRoleSelection} />;
    }
    if (userType === 'employee') {
        return <Login onLogin={handleLogin} employees={[]} shopIsSetup={false} onBack={handleBackToRoleSelection}/>;
    }
  }

  // 3. If shop IS set up, but no one is logged in, show the Login screen.
  // This is the correct flow for subsequent launches and after logging out.
  if (!currentUser) {
      return <Login onLogin={handleLogin} employees={employees} shopIsSetup={true} />;
  }
  
  // 4. If a user is logged in, show the main app.
  const managementRoles = ['Director', 'Manager'];
  const canViewManagementTabs = managementRoles.includes(currentUser.role);
  
  const handleToggleLowStock = () => {
    setIsLowStockOpen(prevIsOpen => {
      if (!prevIsOpen) setLastViewedLowStockCount(lowStockProducts.length);
      return !prevIsOpen;
    });
  };

  const shouldShowBadge = lowStockProducts.length > lastViewedLowStockCount || (lowStockProducts.length > 0 && !isLowStockOpen && lastViewedLowStockCount === 0);

  return (
    <div className="bg-background min-h-screen font-sans text-text-primary flex flex-col">
      <header className="bg-primary shadow-md p-4 flex justify-between items-center text-white sticky top-0 z-10">
        <div>
          <h1 className="text-xl font-bold">EasyBiz Manager</h1>
          <p className="text-sm text-gray-300">{shopDetails?.shopName || 'Your Shop'}</p>
        </div>
        <div className="flex items-center space-x-4">
            <SyncStatusIndicator />
            {canViewManagementTabs && lowStockProducts.length > 0 && (
              <div className="relative">
                <button onClick={handleToggleLowStock} className="relative transition-transform duration-200 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-accent rounded-full p-1">
                  <BellIcon className="w-7 h-7 text-accent" />
                  {shouldShowBadge && (
                    <span className="absolute top-0 right-0 block h-5 w-5 rounded-full bg-secondary ring-2 ring-primary text-white text-xs flex items-center justify-center">{lowStockProducts.length}</span>
                  )}
                </button>
                {isLowStockOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg shadow-xl z-20 text-text-primary p-4">
                    <h4 className="font-bold text-md mb-2">Low Stock Items</h4>
                    <ul className="space-y-2 max-h-60 overflow-y-auto">
                      {lowStockProducts.map(p => (
                        <li key={p.id} className="text-sm flex justify-between border-b pb-1">
                          <span>{p.name}</span>
                          <span className="font-semibold">Stock: <span className="text-red-600">{p.quantity}</span>/{p.lowStockAlert}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
            <button onClick={() => setCurrentView('PROFILE')} className="transition-transform duration-200 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-accent rounded-full">
              <UserCircleIcon className="w-8 h-8 text-accent"/>
            </button>
        </div>
      </header>
      <main className="flex-grow p-4 mb-16 overflow-y-auto">{renderView()}</main>
      <nav className="fixed bottom-0 left-0 right-0 bg-primary shadow-lg flex justify-around z-10 border-t border-green-700">
        <NavItem view="DASHBOARD" label="Home" icon={<HomeIcon className="w-6 h-6" />} />
        <NavItem view="SALES" label="Sell" icon={<ShoppingCartIcon className="w-6 h-6" />} />
        <NavItem view="SHOP" label="Shop" icon={<ArchiveIcon className="w-6 h-6" />} />
        {canViewManagementTabs && (<NavItem view="REPORTS" label="Reports" icon={<ChartBarIcon className="w-6 h-6" />} />)}
      </nav>
    </div>
  );
};
export default App;