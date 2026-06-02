import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { X } from 'lucide-react';

export const ExpensesForm = ({ expense, onSubmit, onCancel, isLoading }) => {
  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      amount: '',
      description: '',
      category: 'office_supplies',
      receiptPhoto: ''
    }
  });

  useEffect(() => {
    if (expense) {
      const d = new Date(expense.date || expense.createdAt?.toDate?.() || new Date());
      reset({
        ...expense,
        date: d.toISOString().split('T')[0]
      });
    } else {
      reset({
        date: new Date().toISOString().split('T')[0],
        amount: '',
        description: '',
        category: 'office_supplies',
        receiptPhoto: ''
      });
    }
  }, [expense, reset]);

  return (
    <Card glass className="relative animate-fade-in border-destructive/20 shadow-destructive/5">
      <button 
        onClick={onCancel}
        className="absolute right-4 top-4 text-secondary-foreground hover:text-foreground transition-colors"
      >
        <X className="w-5 h-5" />
      </button>
      
      <h3 className="text-lg font-bold text-foreground mb-4">
        {expense ? 'Edit Expense' : 'Log New Expense'}
      </h3>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Date *</label>
            <input
              type="date"
              {...register('date', { required: 'Date is required' })}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-destructive outline-none"
            />
            {errors.date && <p className="text-destructive text-xs mt-1">{errors.date.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Amount (₹) *</label>
            <input
              type="number"
              step="0.01"
              {...register('amount', { 
                required: 'Amount is required', 
                min: { value: 0.01, message: 'Must be greater than 0' } 
              })}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-destructive outline-none"
            />
            {errors.amount && <p className="text-destructive text-xs mt-1">{errors.amount.message}</p>}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-1">Description *</label>
            <input
              type="text"
              placeholder="e.g. Printer ink"
              {...register('description', { required: 'Description is required' })}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-destructive outline-none"
            />
            {errors.description && <p className="text-destructive text-xs mt-1">{errors.description.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Category</label>
            <select
              {...register('category')}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-destructive outline-none"
            >
              <option value="office_supplies">Office Supplies</option>
              <option value="rent">Rent</option>
              <option value="utilities">Utilities</option>
              <option value="software">Software/Subscriptions</option>
              <option value="travel">Travel</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Receipt URL (Optional)</label>
            <input
              type="url"
              placeholder="https://..."
              {...register('receiptPhoto')}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-destructive outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <Button type="button" variant="ghost" onClick={onCancel} disabled={isLoading}>Cancel</Button>
          <Button type="submit" variant="destructive" isLoading={isLoading}>
            {expense ? 'Update Expense' : 'Save Expense'}
          </Button>
        </div>
      </form>
    </Card>
  );
};
