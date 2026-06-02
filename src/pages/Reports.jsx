import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { salesService, expensesService } from '../services/db';
import { useFirestore } from '../hooks/useFirestore';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { startOfMonth, endOfMonth, subMonths, format } from 'date-fns';
import { Download, FileSpreadsheet } from 'lucide-react';
import { exportToExcel } from '../utils/excelExport';
import toast from 'react-hot-toast';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export const Reports = () => {
  const [dateRange, setDateRange] = useState('this-month');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    sales: [],
    expenses: [],
    summary: { revenue: 0, expenses: 0, profit: 0 }
  });

  useEffect(() => {
    const fetchReportData = async () => {
      setLoading(true);
      let startDate, endDate;
      const now = new Date();

      if (dateRange === 'this-month') {
        startDate = startOfMonth(now).toISOString();
        endDate = endOfMonth(now).toISOString();
      } else if (dateRange === 'last-month') {
        const lastMonth = subMonths(now, 1);
        startDate = startOfMonth(lastMonth).toISOString();
        endDate = endOfMonth(lastMonth).toISOString();
      } else if (dateRange === 'last-3-months') {
        const last3 = subMonths(now, 3);
        startDate = startOfMonth(last3).toISOString();
        endDate = endOfMonth(now).toISOString();
      } else {
        startDate = new Date(2000, 0, 1).toISOString();
        endDate = new Date(2100, 0, 1).toISOString();
      }

      const [salesRes, expensesRes] = await Promise.all([
        salesService.getByDateRange(startDate, endDate),
        expensesService.getByDateRange(startDate, endDate)
      ]);

      const salesData = salesRes.success ? salesRes.data : [];
      const expensesData = expensesRes.success ? expensesRes.data : [];

      const totalRevenue = salesData.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
      const totalExpenses = expensesData.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);

      setData({
        sales: salesData,
        expenses: expensesData,
        summary: {
          revenue: totalRevenue,
          expenses: totalExpenses,
          profit: totalRevenue - totalExpenses
        }
      });
      setLoading(false);
    };

    fetchReportData();
  }, [dateRange]);

  const handleExportExcel = () => {
    if (data.sales.length === 0 && data.expenses.length === 0) {
      toast.error('No data to export for this period');
      return;
    }

    const exportData = [
      ...data.sales.map(s => ({
        Type: 'Revenue',
        Date: format(new Date(s.date || s.createdAt?.toDate?.() || new Date()), 'PP'),
        Amount: Number(s.amount),
        Description: s.description || 'Sale',
        Category: 'Income'
      })),
      ...data.expenses.map(e => ({
        Type: 'Expense',
        Date: format(new Date(e.date || e.createdAt?.toDate?.() || new Date()), 'PP'),
        Amount: Number(e.amount),
        Description: e.description || 'Expense',
        Category: e.category || 'Other'
      }))
    ].sort((a, b) => new Date(a.Date) - new Date(b.Date));

    const success = exportToExcel(exportData, `BizBot_Financials_${dateRange}`);
    if (success) toast.success('Excel report downloaded successfully!');
  };

  // Process data for Expense Categories Donut Chart
  const expenseCategories = data.expenses.reduce((acc, curr) => {
    const cat = curr.category || 'other';
    acc[cat] = (acc[cat] || 0) + Number(curr.amount || 0);
    return acc;
  }, {});

  const donutData = {
    labels: Object.keys(expenseCategories).map(k => k.replace('_', ' ')),
    datasets: [
      {
        data: Object.values(expenseCategories),
        backgroundColor: [
          '#EF4444', // red
          '#F59E0B', // amber
          '#10B981', // emerald
          '#3B82F6', // blue
          '#8B5CF6', // purple
          '#6B7280', // gray
        ],
        borderWidth: 0,
      },
    ],
  };

  // Process data for Cashflow Bar Chart (by day if month, by month if 3-months)
  const isMultiMonth = dateRange === 'last-3-months' || dateRange === 'all';
  
  const cashflowMap = {};
  [...data.sales.map(s => ({...s, type: 'sale'})), ...data.expenses.map(e => ({...e, type: 'expense'}))].forEach(tx => {
    const date = new Date(tx.date || tx.createdAt?.toDate?.() || new Date());
    const key = isMultiMonth ? format(date, 'MMM yyyy') : format(date, 'MMM dd');
    
    if (!cashflowMap[key]) cashflowMap[key] = { revenue: 0, expenses: 0 };
    
    if (tx.type === 'sale') cashflowMap[key].revenue += Number(tx.amount);
    else cashflowMap[key].expenses += Number(tx.amount);
  });

  const sortedKeys = Object.keys(cashflowMap).sort((a, b) => new Date(a) - new Date(b));

  const barData = {
    labels: sortedKeys,
    datasets: [
      {
        label: 'Revenue',
        data: sortedKeys.map(k => cashflowMap[k].revenue),
        backgroundColor: 'rgba(0, 168, 132, 0.8)',
        borderRadius: 4,
      },
      {
        label: 'Expenses',
        data: sortedKeys.map(k => cashflowMap[k].expenses),
        backgroundColor: 'rgba(239, 68, 68, 0.8)',
        borderRadius: 4,
      }
    ]
  };

  const formatCurrency = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Business Reports</h1>
          <p className="text-secondary-foreground text-sm">Analyze your financial performance.</p>
        </div>
        
        <div className="flex gap-3">
          <Button variant="secondary" onClick={handleExportExcel} disabled={loading}>
            <FileSpreadsheet className="w-4 h-4 mr-2" />
            Export Data
          </Button>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="py-2 px-4 rounded-md border border-secondary bg-background text-foreground focus:ring-2 focus:ring-primary outline-none"
          >
            <option value="this-month">This Month</option>
            <option value="last-month">Last Month</option>
            <option value="last-3-months">Last 3 Months</option>
            <option value="all">All Time</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="space-y-6 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Skeleton className="h-80 w-full lg:col-span-2 rounded-xl" />
            <Skeleton className="h-80 w-full rounded-xl" />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card glass className="border-l-4 border-l-primary">
              <h3 className="text-sm font-medium text-secondary-foreground">Total Revenue</h3>
              <p className="text-2xl font-bold text-foreground mt-2">{formatCurrency(data.summary.revenue)}</p>
            </Card>
            <Card glass className="border-l-4 border-l-destructive">
              <h3 className="text-sm font-medium text-secondary-foreground">Total Expenses</h3>
              <p className="text-2xl font-bold text-foreground mt-2">{formatCurrency(data.summary.expenses)}</p>
            </Card>
            <Card glass className={`border-l-4 ${data.summary.profit >= 0 ? 'border-l-primary' : 'border-l-destructive'}`}>
              <h3 className="text-sm font-medium text-secondary-foreground">Net Profit</h3>
              <p className={`text-2xl font-bold mt-2 ${data.summary.profit >= 0 ? 'text-primary' : 'text-destructive'}`}>
                {formatCurrency(data.summary.profit)}
              </p>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Cashflow Bar Chart */}
            <Card glass className="lg:col-span-2">
              <h3 className="text-lg font-semibold text-foreground mb-4">Cash Flow Overview</h3>
              {sortedKeys.length > 0 ? (
                <div className="h-72 w-full">
                  <Bar 
                    data={barData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      scales: {
                        y: { grid: { color: 'rgba(255, 255, 255, 0.05)' } },
                        x: { grid: { display: false } }
                      }
                    }}
                  />
                </div>
              ) : (
                <div className="h-72 flex items-center justify-center text-secondary-foreground">
                  No data for selected period
                </div>
              )}
            </Card>

            {/* Expenses Donut Chart */}
            <Card glass>
              <h3 className="text-lg font-semibold text-foreground mb-4">Expenses by Category</h3>
              {Object.keys(expenseCategories).length > 0 ? (
                <div className="h-72 w-full relative flex items-center justify-center">
                  <Doughnut 
                    data={donutData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { position: 'bottom', labels: { color: '#888' } }
                      },
                      cutout: '70%'
                    }}
                  />
                </div>
              ) : (
                <div className="h-72 flex items-center justify-center text-secondary-foreground">
                  No expenses logged
                </div>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};
