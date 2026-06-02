import React, { useState, useEffect, useCallback } from 'react';
import { SalesList } from '../components/sales/SalesList';
import { SalesForm } from '../components/sales/SalesForm';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { PlusCircle } from 'lucide-react';
import { salesService } from '../services/db';
import { useFirestore } from '../hooks/useFirestore';
import { startOfMonth, endOfMonth, subMonths } from 'date-fns';

export const Sales = () => {
  const [sales, setSales] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSale, setEditingSale] = useState(null);
  const [dateRange, setDateRange] = useState('this-month'); // this-month, last-month, all
  const { execute, loading } = useFirestore();
  const [initialLoading, setInitialLoading] = useState(true);

  const fetchSales = useCallback(async () => {
    setInitialLoading(true);
    let startDate, endDate;
    const now = new Date();

    if (dateRange === 'this-month') {
      startDate = startOfMonth(now).toISOString();
      endDate = endOfMonth(now).toISOString();
    } else if (dateRange === 'last-month') {
      const lastMonth = subMonths(now, 1);
      startDate = startOfMonth(lastMonth).toISOString();
      endDate = endOfMonth(lastMonth).toISOString();
    } else {
      startDate = new Date(2000, 0, 1).toISOString();
      endDate = new Date(2100, 0, 1).toISOString();
    }

    const res = await salesService.getByDateRange(startDate, endDate);
    if (res.success) {
      setSales(res.data);
    }
    setInitialLoading(false);
  }, [dateRange]);

  useEffect(() => {
    fetchSales();
  }, [fetchSales]);

  const handleOpenForm = (sale = null) => {
    setEditingSale(sale);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setEditingSale(null);
    setIsFormOpen(false);
  };

  const handleSubmit = async (data) => {
    const saleData = {
      ...data,
      amount: Number(data.amount),
      date: new Date(data.date).toISOString()
    };

    let res;
    if (editingSale) {
      res = await execute(salesService.update(editingSale.id, saleData), true, 'Sale updated successfully');
    } else {
      res = await execute(salesService.add(saleData), true, 'Sale logged successfully');
    }

    if (res !== null) {
      handleCloseForm();
      fetchSales(); // Refresh list
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this sale?')) {
      const res = await execute(salesService.delete(id), true, 'Sale deleted');
      if (res !== null) {
        fetchSales();
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Sales</h1>
          <p className="text-secondary-foreground text-sm">Manage your revenue and sales records.</p>
        </div>
        
        {!isFormOpen && (
          <Button onClick={() => handleOpenForm()}>
            <PlusCircle className="w-4 h-4 mr-2" />
            Log Sale
          </Button>
        )}
      </div>

      {isFormOpen && (
        <SalesForm 
          sale={editingSale} 
          onSubmit={handleSubmit} 
          onCancel={handleCloseForm} 
          isLoading={loading}
        />
      )}

      {!isFormOpen && (
        <div className="space-y-4">
          <div className="flex overflow-x-auto gap-2 pb-2">
            <Button 
              variant={dateRange === 'this-month' ? 'primary' : 'secondary'} 
              size="sm" 
              onClick={() => setDateRange('this-month')}
            >
              This Month
            </Button>
            <Button 
              variant={dateRange === 'last-month' ? 'primary' : 'secondary'} 
              size="sm" 
              onClick={() => setDateRange('last-month')}
            >
              Last Month
            </Button>
            <Button 
              variant={dateRange === 'all' ? 'primary' : 'secondary'} 
              size="sm" 
              onClick={() => setDateRange('all')}
            >
              All Time
            </Button>
          </div>

          {initialLoading ? (
            <div className="space-y-4 mt-4">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
            </div>
          ) : (
            <SalesList 
              sales={sales} 
              onEdit={handleOpenForm} 
              onDelete={handleDelete} 
            />
          )}
        </div>
      )}
    </div>
  );
};
