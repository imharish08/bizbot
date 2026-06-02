import React, { useState, useEffect, useCallback } from 'react';
import { ExpensesList } from '../components/expenses/ExpensesList';
import { ExpensesForm } from '../components/expenses/ExpensesForm';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { PlusCircle } from 'lucide-react';
import { expensesService } from '../services/db';
import { useFirestore } from '../hooks/useFirestore';
import { startOfMonth, endOfMonth, subMonths } from 'date-fns';

export const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [dateRange, setDateRange] = useState('this-month'); 
  const { execute, loading } = useFirestore();
  const [initialLoading, setInitialLoading] = useState(true);

  const fetchExpenses = useCallback(async () => {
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

    const res = await expensesService.getByDateRange(startDate, endDate);
    if (res.success) {
      setExpenses(res.data);
    }
    setInitialLoading(false);
  }, [dateRange]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const handleOpenForm = (expense = null) => {
    setEditingExpense(expense);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setEditingExpense(null);
    setIsFormOpen(false);
  };

  const handleSubmit = async (data) => {
    const expenseData = {
      ...data,
      amount: Number(data.amount),
      date: new Date(data.date).toISOString()
    };

    let res;
    if (editingExpense) {
      res = await execute(expensesService.update(editingExpense.id, expenseData), true, 'Expense updated successfully');
    } else {
      res = await execute(expensesService.add(expenseData), true, 'Expense logged successfully');
    }

    if (res !== null) {
      handleCloseForm();
      fetchExpenses(); 
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      const res = await execute(expensesService.delete(id), true, 'Expense deleted');
      if (res !== null) {
        fetchExpenses();
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Expenses</h1>
          <p className="text-secondary-foreground text-sm">Track your business expenses and outflows.</p>
        </div>
        
        {!isFormOpen && (
          <Button variant="destructive" onClick={() => handleOpenForm()}>
            <PlusCircle className="w-4 h-4 mr-2" />
            Add Expense
          </Button>
        )}
      </div>

      {isFormOpen && (
        <ExpensesForm 
          expense={editingExpense} 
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
            <ExpensesList 
              expenses={expenses} 
              onEdit={handleOpenForm} 
              onDelete={handleDelete} 
            />
          )}
        </div>
      )}
    </div>
  );
};
