import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { Sale, Employee, Role } from '../types';
import { PlusIcon, ShoppingCartIcon, UserGroupIcon, SparklesIcon, GiftIcon, Squares2X2Icon, MegaphoneIcon } from './Icons';
import { generateInsights } from '../services/geminiService';
import { ShopTab } from '../App';

interface DashboardProps {
  sales: Sale[];
  onNavigate: (view: 'DASHBOARD' | 'SALES' | 'SHOP' | 'REPORTS', tab?: ShopTab) => void;
  currentUser: Employee;
}

const StatCard: React.FC<{ title: string; value: string; items: string }> = ({ title, value, items }) => (
  <div className="bg-white p-4 rounded-lg shadow-md flex-1 text-center">
    <h3 className="text-sm font-medium text-text-secondary">{title}</h3>
    <p className="text-2xl font-bold text-primary">₵{value}</p>
    <p className="text-xs text-gray-500">{items} items sold</p>
  </div>
);

const QuickActionButton: React.FC<{ label: string; icon: React.ReactNode; onClick: () => void; }> = ({ label, icon, onClick }) => (
  <button onClick={onClick} className="flex flex-col items-center space-y-2 text-primary hover:text-green-700 transition-colors">
    <div className="bg-green-100 p-4 rounded-full">{icon}</div>
    <span className="text-sm font-medium">{label}</span>
  </button>
);

const Dashboard: React.FC<DashboardProps> = ({ sales, onNavigate, currentUser }) => {
  const [insights, setInsights] = useState<string>('');
  const [isLoadingInsights, setIsLoadingInsights] = useState<boolean>(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    const interval = setInterval(() => {
        if (!scrollContainer) return;

        const { scrollLeft, scrollWidth, clientWidth } = scrollContainer;
        const cardWidth = scrollContainer.children[0]?.clientWidth || 0;
        const gap = 16; // space-x-4
        let nextScrollLeft = scrollLeft + cardWidth + gap;

        // If scrolling past the last element, loop back to the beginning
        if (nextScrollLeft >= scrollWidth - clientWidth) {
            nextScrollLeft = 0;
        }

        scrollContainer.scrollTo({ left: nextScrollLeft, behavior: 'smooth' });
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const handleGenerateInsights = useCallback(async () => {
    setIsLoadingInsights(true);
    const result = await generateInsights(sales);
    setInsights(result);
    setIsLoadingInsights(false);
  }, [sales]);

  const salesMetrics = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    let todaySales = 0;
    let todayItems = 0;
    let weeklySales = 0;
    let weeklyItems = 0;
    let monthlySales = 0;
    let monthlyItems = 0;

    sales.forEach(sale => {
      const saleDate = new Date(sale.timestamp);
      const itemsSold = sale.items.reduce((sum, item) => sum + item.quantity, 0);

      if (saleDate >= startOfMonth) {
        monthlySales += sale.total;
        monthlyItems += itemsSold;
      }
      if (saleDate >= startOfWeek) {
        weeklySales += sale.total;
        weeklyItems += itemsSold;
      }
      if (saleDate >= today) {
        todaySales += sale.total;
        todayItems += itemsSold;
      }
    });

    return {
      today: { sales: todaySales.toFixed(2), items: todayItems },
      weekly: { sales: weeklySales.toFixed(2), items: weeklyItems },
      monthly: { sales: monthlySales.toFixed(2), items: monthlyItems },
    };
  }, [sales]);
  
  const recentActivities = sales.slice(0, 3).map(sale => ({
      id: sale.id,
      action: `New Sale: ₵${sale.total.toFixed(2)}`,
      time: new Date(sale.timestamp).toLocaleTimeString('en-GH', { hour: '2-digit', minute: '2-digit' }),
  }));

  const canManageStaff = currentUser.role === Role.DIRECTOR || currentUser.role === Role.MANAGER;

  return (
    <div className="space-y-6">
       <div className="mb-2">
            <div ref={scrollContainerRef} className="flex space-x-4 overflow-x-auto pb-2 scroll-smooth snap-x snap-mandatory" style={{ scrollbarWidth: 'none', '-ms-overflow-style': 'none' }}>
                <style>{`.overflow-x-auto::-webkit-scrollbar { display: none; }`}</style>
                 <button 
                    onClick={() => alert('Navigating to Referral Rewards page...')}
                    className="flex-shrink-0 w-2/3 sm:w-1/2 md:w-1/3 bg-gradient-to-br from-purple-500 to-indigo-600 p-4 rounded-xl shadow-lg text-white space-y-2 flex flex-col items-center justify-center text-center snap-start transition-transform hover:scale-105"
                >
                    <GiftIcon className="w-8 h-8 opacity-80" />
                    <h3 className="font-bold text-lg">Referral Rewards</h3>
                    <p className="text-xs">Refer a friend and earn credits towards your next subscription.</p>
                </button>
                <button
                    onClick={() => alert('Navigating to New Apps page...')}
                    className="flex-shrink-0 w-2/3 sm:w-1/2 md:w-1/3 bg-gradient-to-br from-blue-400 to-cyan-500 p-4 rounded-xl shadow-lg text-white space-y-2 flex flex-col items-center justify-center text-center snap-start transition-transform hover:scale-105"
                >
                    <Squares2X2Icon className="w-8 h-8 opacity-80" />
                    <h3 className="font-bold text-lg">New Apps Available</h3>
                    <p className="text-xs">Explore our new suite of tools for delivery and online ordering.</p>
                </button>
                <button
                    onClick={() => alert('Navigating to Affiliate Program page...')}
                    className="flex-shrink-0 w-2/3 sm:w-1/2 md:w-1/3 bg-gradient-to-br from-orange-400 to-red-500 p-4 rounded-xl shadow-lg text-white space-y-2 flex flex-col items-center justify-center text-center snap-start transition-transform hover:scale-105"
                >
                    <MegaphoneIcon className="w-8 h-8 opacity-80" />
                    <h3 className="font-bold text-lg">Become an Affiliate</h3>
                    <p className="text-xs">Earn commissions by promoting EasyBiz Manager to other shop owners.</p>
                </button>
            </div>
        </div>

      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-text-secondary">Shop Insights</h2>
        <div className="flex justify-around space-x-2 sm:space-x-4 mt-4">
          <StatCard title="Today's Sales" value={salesMetrics.today.sales} items={`${salesMetrics.today.items}`} />
          <StatCard title="Weekly Sales" value={salesMetrics.weekly.sales} items={`${salesMetrics.weekly.items}`} />
          <StatCard title="Monthly Sales" value={salesMetrics.monthly.sales} items={`${salesMetrics.monthly.items}`} />
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-text-secondary mb-4">Quick Actions</h2>
        <div className="flex justify-around">
          <QuickActionButton label="Add Inventory" icon={<PlusIcon className="w-6 h-6" />} onClick={() => onNavigate('SHOP', 'INVENTORY')} />
          <QuickActionButton label="Start Sale" icon={<ShoppingCartIcon className="w-6 h-6" />} onClick={() => onNavigate('SALES')} />
          {canManageStaff && (
            <QuickActionButton label="Add Staff" icon={<UserGroupIcon className="w-6 h-6" />} onClick={() => onNavigate('SHOP', 'TEAM')} />
          )}
        </div>
      </div>
      
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-text-secondary mb-2">EasyBiz AI Assistant</h2>
         <button 
          onClick={handleGenerateInsights}
          disabled={isLoadingInsights}
          className="w-full flex items-center justify-center bg-accent text-primary font-bold py-3 px-4 rounded-lg hover:bg-yellow-400 transition-all duration-300 disabled:bg-gray-400"
        >
          <SparklesIcon className="w-5 h-5 mr-2"/>
          {isLoadingInsights ? 'Thinking...' : 'Get Smart Insights'}
        </button>
        {isLoadingInsights && <div className="mt-4 text-center text-text-secondary">Generating tips for your shop...</div>}
        {insights && (
          <div className="mt-4 p-4 bg-green-50 border border-primary rounded-lg">
            <p className="text-sm text-text-primary whitespace-pre-wrap">{insights}</p>
          </div>
        )}
      </div>

      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-text-secondary mb-4">Recent Activities</h2>
        <ul className="space-y-3">
            {recentActivities.length > 0 ? recentActivities.map(activity => (
                 <li key={activity.id} className="flex justify-between items-center text-sm">
                    <span className="text-text-primary">{activity.action}</span>
                    <span className="text-gray-500">{activity.time}</span>
                </li>
            )) : <p className="text-center text-gray-500 py-4">No recent activities.</p>}
        </ul>
      </div>
    </div>
  );
};

export default Dashboard;