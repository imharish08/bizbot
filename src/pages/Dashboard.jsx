import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { Badge } from '../components/ui/Badge';
import { 
  TrendingUp, 
  TrendingDown, 
  PlusCircle, 
  FileText, 
  Users, 
  Receipt,
  AlertTriangle,
  ShoppingCart
} from 'lucide-react';
import { 
  salesService, 
  expensesService, 
  inventoryService 
} from '../services/db';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend
} from 'chart.js';
import { subDays, format } from 'date-fns';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend
);

export const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    todaySales: 0,
    monthRevenue: 0,
    totalExpenses: 0,
    netProfit: 0,
    recentTransactions: [],
    lowStockItems: [],
    chartData: { labels: [], datasets: [] }
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch Today's Sales
        const todaySalesRes = await salesService.getTodayTotal();
        const todaySales = todaySalesRes.success ? todaySalesRes.data : 0;

        // Fetch Month Revenue and Expenses
        const today = new Date();
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const startOfLast7Days = subDays(today, 6);
        
        // Parallel fetching
        const [
          monthSalesRes, 
          monthExpensesRes, 
          last7DaysSalesRes,
          last7DaysExpensesRes,
          lowStockRes
        ] = await Promise.all([
          salesService.getByDateRange(startOfMonth.toISOString(), today.toISOString()),
          expensesService.getMonthTotal(),
          salesService.getByDateRange(startOfLast7Days.toISOString(), today.toISOString()),
          expensesService.getByDateRange(startOfLast7Days.toISOString(), today.toISOString()),
          inventoryService.getLowStock()
        ]);

        const monthSalesList = monthSalesRes.success ? monthSalesRes.data : [];
        const monthRevenue = monthSalesList.reduce((acc, sale) => acc + (Number(sale.amount) || 0), 0);
        const totalExpenses = monthExpensesRes.success ? monthExpensesRes.data : 0;
        const netProfit = monthRevenue - totalExpenses;

        const lowStockItems = lowStockRes.success ? lowStockRes.data : [];

        // Combine last 7 days transactions
        const recentSales = last7DaysSalesRes.success ? last7DaysSalesRes.data.map(s => ({...s, type: 'sale'})) : [];
        const recentExpenses = last7DaysExpensesRes.success ? last7DaysExpensesRes.data.map(e => ({...e, type: 'expense'})) : [];
        
        const recentTransactions = [...recentSales, ...recentExpenses]
          .sort((a, b) => new Date(b.createdAt?.toDate?.() || b.date || new Date()) - new Date(a.createdAt?.toDate?.() || a.date || new Date()))
          .slice(0, 5);

        // Prepare Chart Data
        const chartLabels = Array.from({length: 7}).map((_, i) => format(subDays(today, 6 - i), 'MMM dd'));
        const chartSales = Array(7).fill(0);
        
        recentSales.forEach(sale => {
          if (!sale.date) return;
          const saleDate = new Date(sale.date);
          const diffDays = Math.floor((today - saleDate) / (1000 * 60 * 60 * 24));
          if (diffDays >= 0 && diffDays < 7) {
            chartSales[6 - diffDays] += Number(sale.amount);
          }
        });

        setData({
          todaySales,
          monthRevenue,
          totalExpenses,
          netProfit,
          recentTransactions,
          lowStockItems,
          chartData: {
            labels: chartLabels,
            datasets: [
              {
                fill: true,
                label: 'Sales (₹)',
                data: chartSales,
                borderColor: '#00A884',
                backgroundColor: 'rgba(0, 168, 132, 0.2)',
                tension: 0.4,
              }
            ]
          }
        });

      } catch (error) {
        console.error("Failed to load dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const AnimatedNumber = ({ value }) => {
    return <span>{formatCurrency(value)}</span>;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 w-full rounded-2xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-80 w-full rounded-2xl" />
            <Skeleton className="h-40 w-full rounded-2xl" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-64 w-full rounded-2xl" />
            <Skeleton className="h-64 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card glass className="flex flex-col">
          <span className="text-sm font-medium text-secondary-foreground">Today's Sales</span>
          <div className="mt-2 flex items-center justify-between">
            <h3 className="text-2xl font-bold text-foreground"><AnimatedNumber value={data.todaySales} /></h3>
            <Badge className="bg-primary/20 text-primary border-0"><TrendingUp className="w-3 h-3 mr-1"/> 12%</Badge>
          </div>
        </Card>
        
        <Card glass className="flex flex-col">
          <span className="text-sm font-medium text-secondary-foreground">Month Revenue</span>
          <div className="mt-2 flex items-center justify-between">
            <h3 className="text-2xl font-bold text-foreground"><AnimatedNumber value={data.monthRevenue} /></h3>
            <Badge className="bg-primary/20 text-primary border-0"><TrendingUp className="w-3 h-3 mr-1"/> 8%</Badge>
          </div>
        </Card>

        <Card glass className="flex flex-col">
          <span className="text-sm font-medium text-secondary-foreground">Total Expenses</span>
          <div className="mt-2 flex items-center justify-between">
            <h3 className="text-2xl font-bold text-foreground"><AnimatedNumber value={data.totalExpenses} /></h3>
            <Badge variant="destructive" className="bg-destructive/20 text-destructive border-0"><TrendingDown className="w-3 h-3 mr-1"/> 2%</Badge>
          </div>
        </Card>

        <Card glass className="flex flex-col">
          <span className="text-sm font-medium text-secondary-foreground">Net Profit</span>
          <div className="mt-2 flex items-center justify-between">
            <h3 className="text-2xl font-bold text-foreground"><AnimatedNumber value={data.netProfit} /></h3>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Sales Chart */}
          <Card glass className="p-4">
            <h3 className="text-lg font-semibold text-foreground mb-4">Sales Overview (Last 7 Days)</h3>
            <div className="h-64 w-full">
              <Line 
                data={data.chartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: false }
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      grid: { color: 'rgba(255, 255, 255, 0.05)' }
                    },
                    x: {
                      grid: { display: false }
                    }
                  }
                }}
              />
            </div>
          </Card>

          {/* Quick Actions Grid */}
          <Card glass>
            <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Button variant="secondary" className="flex flex-col h-auto py-4 gap-2" onClick={() => navigate('/sales')}>
                <ShoppingCart className="w-6 h-6 text-primary" />
                <span className="text-sm">Log Sale</span>
              </Button>
              <Button variant="secondary" className="flex flex-col h-auto py-4 gap-2" onClick={() => navigate('/expenses')}>
                <Receipt className="w-6 h-6 text-destructive" />
                <span className="text-sm">Add Expense</span>
              </Button>
              <Button variant="secondary" className="flex flex-col h-auto py-4 gap-2" onClick={() => navigate('/invoices')}>
                <FileText className="w-6 h-6 text-blue-500" />
                <span className="text-sm">Create Invoice</span>
              </Button>
              <Button variant="secondary" className="flex flex-col h-auto py-4 gap-2" onClick={() => navigate('/customers')}>
                <Users className="w-6 h-6 text-purple-500" />
                <span className="text-sm">Add Customer</span>
              </Button>
            </div>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          
          {/* Low Stock Alert */}
          {data.lowStockItems.length > 0 && (
            <Card glass className="border-orange-500/50 bg-orange-500/5">
              <div className="flex items-center gap-2 mb-4 text-orange-500">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-lg font-semibold">Low Stock Alerts</h3>
              </div>
              <div className="space-y-3">
                {data.lowStockItems.slice(0, 4).map((item) => (
                  <div key={item.id} className="flex justify-between items-center p-3 rounded-lg bg-secondary/50">
                    <div>
                      <p className="font-medium text-sm text-foreground">{item.name}</p>
                      <p className="text-xs text-secondary-foreground">SKU: {item.sku}</p>
                    </div>
                    <Badge variant="destructive">{item.quantity} left</Badge>
                  </div>
                ))}
                {data.lowStockItems.length > 4 && (
                  <Button variant="ghost" className="w-full text-xs" onClick={() => navigate('/inventory')}>
                    View all {data.lowStockItems.length} items
                  </Button>
                )}
              </div>
            </Card>
          )}

          {/* Recent Transactions List */}
          <Card glass>
            <h3 className="text-lg font-semibold text-foreground mb-4">Recent Transactions</h3>
            {data.recentTransactions.length > 0 ? (
              <div className="space-y-4">
                {data.recentTransactions.map((tx, i) => (
                  <div key={i} className="flex items-center justify-between pb-3 border-b border-secondary last:border-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${tx.type === 'sale' ? 'bg-primary/20 text-primary' : 'bg-destructive/20 text-destructive'}`}>
                        {tx.type === 'sale' ? <PlusCircle className="w-4 h-4" /> : <Receipt className="w-4 h-4" />}
                      </div>
                      <div>
                        <p className="font-medium text-sm text-foreground">{tx.description || (tx.type === 'sale' ? 'Sale' : 'Expense')}</p>
                        <p className="text-xs text-secondary-foreground">{format(new Date(tx.date || tx.createdAt?.toDate?.() || new Date()), 'MMM dd, p')}</p>
                      </div>
                    </div>
                    <span className={`font-semibold text-sm ${tx.type === 'sale' ? 'text-primary' : 'text-foreground'}`}>
                      {tx.type === 'sale' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-secondary-foreground text-center py-4">No recent transactions</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
