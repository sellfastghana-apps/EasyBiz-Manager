import React, { useState, useMemo } from 'react';
import { Sale, Expense, Product, Employee, Role } from '../types';
import { XMarkIcon, ChevronLeftIcon, ChevronRightIcon, TrashIcon } from './Icons';

interface ReportsProps {
  sales: Sale[];
  expenses: Expense[];
  setExpenses: React.Dispatch<React.SetStateAction<Expense[]>>;
  products: Product[];
  employees: Employee[];
  currentUser: Employee;
}

type ReportsTab = 'SALES' | 'EXPENSES' | 'PROFIT';

interface DailySummaryItem {
    name: string;
    quantity: number;
}

const TodaySalesSummaryModal: React.FC<{ summary: DailySummaryItem[]; onClose: () => void; }> = ({ summary, onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-20 p-4">
        <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md max-h-[80vh] flex flex-col">
            <div className="flex justify-between items-center mb-4 flex-shrink-0">
                <h2 className="text-xl font-bold text-text-primary">
                    Today's Sales Summary ({new Date().toLocaleDateString('en-GH')})
                </h2>
                <button onClick={onClose} className="text-gray-500 hover:text-gray-800"><XMarkIcon className="w-6 h-6" /></button>
            </div>
            <div className="overflow-y-auto">
                {summary.length > 0 ? (
                    <ul className="space-y-3">
                        {summary.map(item => (
                            <li key={item.name} className="flex justify-between items-center border-b pb-2 text-sm">
                                <span className="text-text-secondary">{item.name}</span>
                                <span className="font-bold text-primary">{item.quantity} sold</span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-center text-gray-600 py-8">No items sold today.</p>
                )}
            </div>
        </div>
    </div>
);


const SalesHistoryView: React.FC<{ sales: Sale[] }> = ({ sales }) => {
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
  const [timePeriod, setTimePeriod] = useState<'all' | 'today' | 'week' | 'month' | 'year'>('all');

  const filteredSales = useMemo(() => {
    if (timePeriod === 'all') return sales;

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const weekStart = new Date(todayStart);
    weekStart.setDate(todayStart.getDate() - todayStart.getDay());
    
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const yearStart = new Date(now.getFullYear(), 0, 1);

    let startDate: Date;
    switch (timePeriod) {
        case 'today': startDate = todayStart; break;
        case 'week': startDate = weekStart; break;
        case 'year': startDate = yearStart; break;
        case 'month': default: startDate = monthStart; break;
    }

    return sales.filter(s => new Date(s.timestamp) >= startDate);
  }, [sales, timePeriod]);


  const todaysSalesSummary = useMemo(() => {
    const summary = new Map<string, { name: string, quantity: number }>();
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const todaySales = sales.filter(s => new Date(s.timestamp) >= todayStart);

    for (const sale of todaySales) {
        for (const item of sale.items) {
            const existing = summary.get(item.productId);
            if (existing) {
                existing.quantity += item.quantity;
            } else {
                summary.set(item.productId, { name: item.name, quantity: item.quantity });
            }
        }
    }

    return Array.from(summary.values()).sort((a, b) => b.quantity - a.quantity);
  }, [sales]);
  
  const timePeriods: { id: 'all' | 'today' | 'week' | 'month' | 'year'; label: string }[] = [
    { id: 'all', label: 'All Time' },
    { id: 'today', label: 'Today' },
    { id: 'week', label: 'Week' },
    { id: 'month', label: 'Month' },
    { id: 'year', label: 'Year' },
  ];

  return (
    <>
        <div className="bg-white p-4 rounded-lg shadow-md">
            <div className="flex justify-center bg-gray-100 rounded-lg p-1 mb-4">
                {timePeriods.map(({ id, label }) => (
                    <button
                        key={id}
                        onClick={() => setTimePeriod(id)}
                        className={`w-full py-2 px-1 text-xs sm:text-sm font-semibold rounded-md transition-colors ${
                            timePeriod === id
                            ? 'bg-primary text-white shadow'
                            : 'text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        {label}
                    </button>
                ))}
            </div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">Transaction History</h3>
            </div>
            <ul className="space-y-3 max-h-[50vh] overflow-y-auto">
                {filteredSales.map(sale => (
                    <li key={sale.id} className="border-b pb-2">
                        <div className="flex justify-between items-center">
                            <span className="font-semibold">Sale #{sale.id.slice(-4)}</span>
                            <span className="font-bold text-primary">₵{sale.total.toFixed(2)}</span>
                        </div>
                        <div className="text-sm text-gray-500">
                            <span>{new Date(sale.timestamp).toLocaleString('en-GH')}</span> | <span>{sale.paymentMethod}</span>
                        </div>
                    </li>
                ))}
                {filteredSales.length === 0 && <p className="text-center text-gray-500 py-8">No sales recorded for this period.</p>}
            </ul>
             <div className="mt-4 pt-4 border-t border-gray-200 flex justify-center">
                <button 
                    onClick={() => setIsSummaryModalOpen(true)}
                    className="bg-accent text-primary font-semibold py-2 px-4 rounded-lg hover:bg-yellow-400 transition-colors text-sm shadow-sm"
                >
                    Generate Today's Sales Summary
                </button>
            </div>
        </div>
        {isSummaryModalOpen && <TodaySalesSummaryModal summary={todaysSalesSummary} onClose={() => setIsSummaryModalOpen(false)} />}
    </>
  );
}

const ExpenseTrackerView: React.FC<{ expenses: Expense[], setExpenses: React.Dispatch<React.SetStateAction<Expense[]>>, employees: Employee[], currentUser: Employee }> = ({ expenses, setExpenses, employees, currentUser }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const initialFormState = { description: '', category: 'Utilities', amount: '', employeeId: '' };
  const [newExpense, setNewExpense] = useState(initialFormState);
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('month');

  const filteredExpenses = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const weekStart = new Date(todayStart);
    weekStart.setDate(todayStart.getDate() - todayStart.getDay());
    
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const yearStart = new Date(now.getFullYear(), 0, 1);

    let startDate: Date;
    switch (timePeriod) {
        case 'today': startDate = todayStart; break;
        case 'week': startDate = weekStart; break;
        case 'year': startDate = yearStart; break;
        case 'month': default: startDate = monthStart; break;
    }

    return expenses.filter(e => new Date(e.timestamp) >= startDate);
  }, [expenses, timePeriod]);
  
  const totalExpenses = useMemo(() => filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0), [filteredExpenses]);
  const expenseCategories = ['Utilities', 'Logistics', 'Rent', 'Supplies', 'Payroll', 'Other'];
  
  const canManageExpenses = currentUser.role === Role.DIRECTOR || currentUser.role === Role.MANAGER;

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setNewExpense(initialFormState);
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const updatedExpense = { ...newExpense, [name]: value };

    if (name === 'category' && value === 'Payroll') {
      if (updatedExpense.employeeId) {
        const employee = employees.find(e => e.id === updatedExpense.employeeId);
        if (employee) updatedExpense.description = `Salary for ${employee.name}`;
      }
    } else if (name === 'category' && value !== 'Payroll') {
        updatedExpense.employeeId = '';
        if(newExpense.description.startsWith('Salary for')) {
            updatedExpense.description = '';
        }
    }

    if (name === 'employeeId' && value) {
        const employee = employees.find(e => e.id === value);
        if (employee) {
            updatedExpense.description = `Salary for ${employee.name}`;
        }
    }
    setNewExpense(updatedExpense);
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpense.description.trim() || !newExpense.amount) return;

    const expenseToAdd: Expense = {
        id: `exp${Date.now()}`,
        description: newExpense.description.trim(),
        category: newExpense.category,
        amount: parseFloat(newExpense.amount),
        timestamp: new Date().toISOString(),
    };
    
    setExpenses(prev => [expenseToAdd, ...prev].sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    handleCloseModal();
  };

  const handleDeleteExpense = (expenseId: string) => {
    if (window.confirm('Are you sure you want to delete this expense? This action cannot be undone.')) {
        setExpenses(prev => prev.filter(exp => exp.id !== expenseId));
    }
  };

  const timePeriods: { id: TimePeriod; label: string }[] = [
    { id: 'today', label: 'Today' },
    { id: 'week', label: 'Week' },
    { id: 'month', label: 'Month' },
    { id: 'year', label: 'Year' },
  ];
  const periodLabel = `This ${timePeriod.charAt(0).toUpperCase() + timePeriod.slice(1)}`;

  return (
    <>
        <div className="space-y-4">
            <button onClick={handleOpenModal} className="w-full bg-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-green-800 transition-all">
                Add New Expense
            </button>
             <div className="flex justify-center bg-gray-100 rounded-lg p-1">
                {timePeriods.map(({ id, label }) => (
                    <button
                        key={id}
                        onClick={() => setTimePeriod(id)}
                        className={`w-full py-2 px-1 text-sm font-semibold rounded-md transition-colors ${
                            timePeriod === id
                            ? 'bg-primary text-white shadow'
                            : 'text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        {label}
                    </button>
                ))}
            </div>
            <div className="bg-white p-4 rounded-lg shadow-md">
                <div className="flex justify-between items-baseline mb-2">
                    <h3 className="font-bold text-lg">Expenses ({periodLabel})</h3>
                    <p className="font-bold text-secondary text-xl">Total: ₵{totalExpenses.toFixed(2)}</p>
                </div>
                <ul className="space-y-3 max-h-96 overflow-y-auto">
                    {filteredExpenses.map(exp => (
                        <li key={exp.id} className="border-b pb-2 flex justify-between items-start">
                            <div>
                                <p className="font-semibold">{exp.description}</p>
                                <p className="text-sm text-gray-500">{exp.category}</p>
                                <p className="text-xs text-gray-400">{new Date(exp.timestamp).toLocaleDateString('en-GH')}</p>
                            </div>
                            <div className="flex items-center space-x-3">
                                <p className="font-medium text-red-600">₵{exp.amount.toFixed(2)}</p>
                                {canManageExpenses && (
                                    <button onClick={() => handleDeleteExpense(exp.id)} className="text-gray-400 hover:text-red-600 p-1">
                                        <TrashIcon className="w-5 h-5"/>
                                    </button>
                                )}
                            </div>
                        </li>
                    ))}
                    {filteredExpenses.length === 0 && (
                        <p className="text-center text-gray-500 py-8">No expenses recorded for this period.</p>
                    )}
                </ul>
            </div>
        </div>
        {isModalOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-20 p-4">
                <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
                    <h2 className="text-2xl font-bold mb-4 text-text-primary">Add New Expense</h2>
                    <form onSubmit={handleAddExpense} className="space-y-4">
                        <div>
                            <label htmlFor="category" className="block text-sm font-medium text-gray-700">Category</label>
                            <select name="category" id="category" value={newExpense.category} onChange={handleInputChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm">
                                {expenseCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                            </select>
                        </div>
                        {newExpense.category === 'Payroll' && (
                            <div>
                                <label htmlFor="employeeId" className="block text-sm font-medium text-gray-700">Employee</label>
                                <select name="employeeId" id="employeeId" value={newExpense.employeeId} onChange={handleInputChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm">
                                    <option value="">Select an employee...</option>
                                    {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
                                </select>
                            </div>
                        )}
                        <div>
                            <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
                            <input type="text" name="description" id="description" value={newExpense.description} onChange={handleInputChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"/>
                        </div>
                        <div>
                            <label htmlFor="amount" className="block text-sm font-medium text-gray-700">Amount (₵)</label>
                            <input type="number" step="0.01" name="amount" id="amount" value={newExpense.amount} onChange={handleInputChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"/>
                        </div>
                        <div className="flex justify-end space-x-3 pt-4 border-t mt-6">
                            <button type="button" onClick={handleCloseModal} className="bg-gray-200 text-gray-800 font-bold py-2 px-6 rounded-lg hover:bg-gray-300 transition-colors">Cancel</button>
                            <button type="submit" className="bg-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-green-800 transition-colors">Save Expense</button>
                        </div>
                    </form>
                </div>
            </div>
        )}
    </>
  );
}

type TimePeriod = 'today' | 'week' | 'month' | 'year';

interface FinancialMetrics {
  totalSales: number;
  costOfGoods: number;
  totalExpenses: number;
  grossProfit: number;
  netProfit: number;
}

const calculateMetricsForDateRange = (startDate: Date, endDate: Date, sales: Sale[], products: Product[], expenses: Expense[]): FinancialMetrics => {
    const filteredSales = sales.filter(s => {
        const saleDate = new Date(s.timestamp);
        return saleDate >= startDate && saleDate <= endDate;
    });
    const filteredExpenses = expenses.filter(e => {
        const expenseDate = new Date(e.timestamp);
        return expenseDate >= startDate && expenseDate <= endDate;
    });

    const productCostMap: Map<string, number> = new Map(products.map(p => [p.id, p.costPrice]));
    
    let totalSales = 0;
    let costOfGoods = 0;

    for (const sale of filteredSales) {
      totalSales += sale.total;
      for (const item of sale.items) {
        const itemCost = productCostMap.get(item.productId) || 0;
        costOfGoods += itemCost * item.quantity;
      }
    }

    const totalExpenses = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const grossProfit = totalSales - costOfGoods;
    const netProfit = grossProfit - totalExpenses;
    
    return { totalSales, costOfGoods, totalExpenses, grossProfit, netProfit };
};

const DailyReportModal: React.FC<{ metrics: FinancialMetrics | null; date: Date; onClose: () => void; }> = ({ metrics, date, onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-20 p-4">
        <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-text-primary">
                    Report for {date.toLocaleDateString('en-GH', { year: 'numeric', month: 'long', day: 'numeric' })}
                </h2>
                <button onClick={onClose} className="text-gray-500 hover:text-gray-800"><XMarkIcon className="w-6 h-6" /></button>
            </div>
            {metrics ? (
                <div className="space-y-4">
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                        <p className="text-sm text-text-secondary">Net Profit</p>
                        <p className={`text-3xl font-bold ${metrics.netProfit >= 0 ? 'text-primary' : 'text-secondary'}`}>
                            ₵{metrics.netProfit.toFixed(2)}
                        </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-center">
                       <div className="bg-gray-100 p-3 rounded-lg">
                           <p className="text-xs text-gray-600">Total Sales</p>
                           <p className="font-bold text-lg text-green-700">₵{metrics.totalSales.toFixed(2)}</p>
                       </div>
                        <div className="bg-red-50 p-3 rounded-lg">
                           <p className="text-xs text-red-600">Expenses</p>
                           <p className="font-bold text-lg text-red-700">₵{metrics.totalExpenses.toFixed(2)}</p>
                       </div>
                    </div>
                </div>
            ) : (
                <p className="text-center text-gray-600 py-8">No sales or expenses recorded on this day.</p>
            )}
        </div>
    </div>
);


const ProfitPulseView: React.FC<{ sales: Sale[], products: Product[], expenses: Expense[] }> = ({ sales, products, expenses }) => {
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('month');
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const timeFilteredMetrics = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const weekStart = new Date(todayStart);
    weekStart.setDate(todayStart.getDate() - todayStart.getDay());
    
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const yearStart = new Date(now.getFullYear(), 0, 1);

    let startDate: Date;
    switch (timePeriod) {
        case 'today': startDate = todayStart; break;
        case 'week': startDate = weekStart; break;
        case 'year': startDate = yearStart; break;
        case 'month': default: startDate = monthStart; break;
    }
    
    return calculateMetricsForDateRange(startDate, now, sales, products, expenses);
  }, [sales, products, expenses, timePeriod]);
  
  const dailyMetrics = useMemo(() => {
      if (!selectedDate) return null;
      const dayStart = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
      const dayEnd = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 23, 59, 59);
      const metrics = calculateMetricsForDateRange(dayStart, dayEnd, sales, products, expenses);
      // Only return metrics if there was activity
      if (metrics.totalSales > 0 || metrics.totalExpenses > 0) {
          return metrics;
      }
      return null;
  }, [selectedDate, sales, products, expenses]);

  const salesDates = useMemo(() => {
    const dates = new Set<string>();
    sales.forEach(sale => {
      const saleDate = new Date(sale.timestamp);
      dates.add(`${saleDate.getFullYear()}-${saleDate.getMonth()}-${saleDate.getDate()}`);
    });
    return dates;
  }, [sales]);

  const renderCalendar = () => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const calendarDays = [];
    // Pad start
    for (let i = 0; i < firstDay; i++) {
        calendarDays.push(<div key={`pad-start-${i}`} className="p-1"></div>);
    }
    // Render days
    for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = `${year}-${month}-${day}`;
        const hasSales = salesDates.has(dateKey);
        const fullDate = new Date(year, month, day);

        calendarDays.push(
            <div key={day} className="text-center py-1">
                <button
                    onClick={() => setSelectedDate(fullDate)}
                    className="w-8 h-8 rounded-full flex items-center justify-center relative hover:bg-accent hover:text-primary transition-colors"
                >
                    {day}
                    {hasSales && <div className="absolute bottom-1 h-1 w-1 bg-primary rounded-full"></div>}
                </button>
            </div>
        );
    }

    return (
        <div className="mt-4 border-t pt-4">
            <div className="flex justify-between items-center mb-2 px-2">
                <button onClick={() => setCalendarDate(new Date(year, month - 1, 1))} className="p-1 rounded-full hover:bg-gray-200"><ChevronLeftIcon className="w-5 h-5"/></button>
                <h4 className="font-semibold">{calendarDate.toLocaleString('en-GH', { month: 'long', year: 'numeric' })}</h4>
                <button onClick={() => setCalendarDate(new Date(year, month + 1, 1))} className="p-1 rounded-full hover:bg-gray-200"><ChevronRightIcon className="w-5 h-5"/></button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-xs text-center text-gray-500 mb-1">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d}>{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
                {calendarDays}
            </div>
        </div>
    );
  };


  const timePeriods: { id: TimePeriod; label: string }[] = [
    { id: 'today', label: 'Today' },
    { id: 'week', label: 'Week' },
    { id: 'month', label: 'Month' },
    { id: 'year', label: 'Year' },
  ];
  const periodLabel = `This ${timePeriod.charAt(0).toUpperCase() + timePeriod.slice(1)}`;

  return (
    <>
     <div className="bg-white p-4 rounded-lg shadow-md space-y-4">
        <div className="flex justify-center bg-gray-100 rounded-lg p-1 mb-2">
            {timePeriods.map(({ id, label }) => (
                <button
                    key={id}
                    onClick={() => setTimePeriod(id)}
                    className={`w-full py-2 px-1 text-sm font-semibold rounded-md transition-colors ${
                        timePeriod === id
                        ? 'bg-primary text-white shadow'
                        : 'text-gray-600 hover:bg-gray-200'
                    }`}
                >
                    {label}
                </button>
            ))}
        </div>
        <h3 className="font-bold text-lg text-center">Profit Pulse ({periodLabel})</h3>
        <div className="text-center p-4 bg-green-50 rounded-lg">
            <p className="text-sm text-text-secondary">Net Profit</p>
            <p className={`text-4xl font-bold ${timeFilteredMetrics.netProfit >= 0 ? 'text-primary' : 'text-secondary'}`}>
                ₵{timeFilteredMetrics.netProfit.toFixed(2)}
            </p>
        </div>
        <div className="grid grid-cols-2 gap-4 text-center">
            <div className="bg-gray-100 p-3 rounded-lg">
                <p className="text-xs text-gray-600">Total Sales</p>
                <p className="font-bold text-lg text-green-700">₵{timeFilteredMetrics.totalSales.toFixed(2)}</p>
            </div>
            <div className="bg-gray-100 p-3 rounded-lg">
                <p className="text-xs text-gray-600">Gross Profit</p>
                <p className="font-bold text-lg text-green-700">₵{timeFilteredMetrics.grossProfit.toFixed(2)}</p>
            </div>
            <div className="bg-red-50 p-3 rounded-lg">
                <p className="text-xs text-red-600">Cost of Goods</p>
                <p className="font-bold text-lg text-red-700">₵{timeFilteredMetrics.costOfGoods.toFixed(2)}</p>
            </div>
             <div className="bg-red-50 p-3 rounded-lg">
                <p className="text-xs text-red-600">Expenses</p>
                <p className="font-bold text-lg text-red-700">₵{timeFilteredMetrics.totalExpenses.toFixed(2)}</p>
            </div>
        </div>
        {timePeriod === 'month' && renderCalendar()}
     </div>
     {selectedDate && <DailyReportModal metrics={dailyMetrics} date={selectedDate} onClose={() => setSelectedDate(null)} />}
    </>
  );
}

const Reports: React.FC<ReportsProps> = ({ sales, expenses, setExpenses, products, employees, currentUser }) => {
  const [activeTab, setActiveTab] = useState<ReportsTab>('PROFIT');
  
  const TabButton: React.FC<{ tab: ReportsTab; label: string }> = ({ tab, label }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`py-2 px-4 w-full text-center font-semibold transition-colors ${
        activeTab === tab
          ? 'border-b-4 border-accent text-primary'
          : 'text-gray-500 hover:bg-gray-100'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="space-y-4">
      <div className="flex bg-white rounded-lg shadow-md overflow-hidden">
        <TabButton tab="PROFIT" label="Profit Pulse" />
        <TabButton tab="SALES" label="Sales" />
        <TabButton tab="EXPENSES" label="Expenses" />
      </div>

      <div>
        {activeTab === 'SALES' && <SalesHistoryView sales={sales} />}
        {activeTab === 'EXPENSES' && <ExpenseTrackerView expenses={expenses} setExpenses={setExpenses} employees={employees} currentUser={currentUser} />}
        {activeTab === 'PROFIT' && <ProfitPulseView sales={sales} products={products} expenses={expenses} />}
      </div>
    </div>
  );
};

export default Reports;
