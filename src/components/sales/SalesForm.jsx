import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { X } from 'lucide-react';

export const SalesForm = ({ sale, onSubmit, onCancel, isLoading }) => {
  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      amount: '',
      description: '',
      customer: '',
      paymentMethod: 'cash',
      notes: ''
    }
  });

  useEffect(() => {
    if (sale) {
      const d = new Date(sale.date || sale.createdAt?.toDate?.() || new Date());
      reset({
        ...sale,
        date: d.toISOString().split('T')[0]
      });
    } else {
      reset({
        date: new Date().toISOString().split('T')[0],
        amount: '',
        description: '',
        customer: '',
        paymentMethod: 'cash',
        notes: ''
      });
    }
  }, [sale, reset]);

  return (
    <Card glass className="relative animate-fade-in border-primary/20 shadow-primary/5">
      <button 
        onClick={onCancel}
        className="absolute right-4 top-4 text-secondary-foreground hover:text-foreground transition-colors"
      >
        <X className="w-5 h-5" />
      </button>
      
      <h3 className="text-lg font-bold text-foreground mb-4">
        {sale ? 'Edit Sale' : 'Log New Sale'}
      </h3>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Date *</label>
            <input
              type="date"
              {...register('date', { required: 'Date is required' })}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none"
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
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
            {errors.amount && <p className="text-destructive text-xs mt-1">{errors.amount.message}</p>}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-1">Description *</label>
            <input
              type="text"
              placeholder="e.g. Website development"
              {...register('description', { required: 'Description is required' })}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
            {errors.description && <p className="text-destructive text-xs mt-1">{errors.description.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Customer (Optional)</label>
            <input
              type="text"
              placeholder="Customer Name"
              {...register('customer')}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Payment Method</label>
            <select
              {...register('paymentMethod')}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none"
            >
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="upi">UPI</option>
              <option value="bank_transfer">Bank Transfer</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-1">Notes</label>
            <textarea
              {...register('notes')}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none h-20 resize-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <Button type="button" variant="ghost" onClick={onCancel} disabled={isLoading}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>
            {sale ? 'Update Sale' : 'Save Sale'}
          </Button>
        </div>
      </form>
    </Card>
  );
};
