import React, { useState, useEffect, useMemo } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { X, Plus, Trash2 } from 'lucide-react';

export const InvoiceForm = ({ invoice, customers, nextInvoiceNumber, onSubmit, onCancel, isLoading }) => {
  const { register, control, handleSubmit, watch, formState: { errors }, reset } = useForm({
    defaultValues: {
      invoiceNumber: nextInvoiceNumber,
      customerId: '',
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      items: [{ description: '', quantity: 1, rate: 0 }],
      taxRate: 0,
      notes: '',
      status: 'unpaid'
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items'
  });

  const watchItems = watch('items');
  const watchTaxRate = watch('taxRate');

  const { subtotal, tax, total } = useMemo(() => {
    const sub = (watchItems || []).reduce((acc, item) => acc + (Number(item.quantity || 0) * Number(item.rate || 0)), 0);
    const taxAmount = sub * (Number(watchTaxRate || 0) / 100);
    return {
      subtotal: sub,
      tax: taxAmount,
      total: sub + taxAmount
    };
  }, [watchItems, watchTaxRate]);

  useEffect(() => {
    if (invoice) {
      reset({
        ...invoice,
        date: new Date(invoice.date || Date.now()).toISOString().split('T')[0],
        dueDate: new Date(invoice.dueDate || Date.now()).toISOString().split('T')[0]
      });
    } else {
      reset({
        invoiceNumber: nextInvoiceNumber,
        customerId: customers[0]?.id || '',
        date: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        items: [{ description: '', quantity: 1, rate: 0 }],
        taxRate: 0,
        notes: '',
        status: 'unpaid'
      });
    }
  }, [invoice, nextInvoiceNumber, customers, reset]);

  const handleFormSubmit = (data) => {
    onSubmit({
      ...data,
      subtotal,
      tax,
      total,
      date: new Date(data.date).toISOString(),
      dueDate: new Date(data.dueDate).toISOString(),
    });
  };

  return (
    <Card glass className="relative animate-fade-in border-primary/20 shadow-primary/5">
      <button 
        onClick={onCancel}
        className="absolute right-4 top-4 text-secondary-foreground hover:text-foreground transition-colors"
      >
        <X className="w-5 h-5" />
      </button>
      
      <h3 className="text-lg font-bold text-foreground mb-4">
        {invoice ? 'Edit Invoice' : 'Create New Invoice'}
      </h3>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Invoice Number *</label>
            <input
              type="text"
              readOnly
              {...register('invoiceNumber')}
              className="w-full rounded-md border border-secondary bg-secondary/50 px-3 py-2 text-foreground outline-none cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Customer *</label>
            <select
              {...register('customerId', { required: 'Customer is required' })}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none"
            >
              <option value="">Select a customer</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {errors.customerId && <p className="text-destructive text-xs mt-1">{errors.customerId.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Date *</label>
            <input
              type="date"
              {...register('date', { required: 'Date is required' })}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Due Date *</label>
            <input
              type="date"
              {...register('dueDate', { required: 'Due date is required' })}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
        </div>

        {/* Line Items */}
        <div>
          <h4 className="text-sm font-medium text-foreground mb-2">Line Items</h4>
          <div className="space-y-3">
            {fields.map((field, index) => (
              <div key={field.id} className="flex flex-col sm:flex-row gap-3 items-start sm:items-center bg-secondary/20 p-3 rounded-lg border border-secondary/50">
                <div className="flex-1 w-full">
                  <input
                    type="text"
                    placeholder="Item description"
                    {...register(`items.${index}.description`, { required: true })}
                    className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground text-sm focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
                <div className="w-full sm:w-24">
                  <input
                    type="number"
                    placeholder="Qty"
                    min="1"
                    {...register(`items.${index}.quantity`, { required: true, min: 1 })}
                    className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground text-sm focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
                <div className="w-full sm:w-32">
                  <input
                    type="number"
                    placeholder="Rate"
                    step="0.01"
                    {...register(`items.${index}.rate`, { required: true, min: 0 })}
                    className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground text-sm focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
                {fields.length > 1 && (
                  <Button type="button" variant="ghost" size="icon" className="text-destructive shrink-0" onClick={() => remove(index)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>
          <Button type="button" variant="ghost" size="sm" className="mt-3 text-primary" onClick={() => append({ description: '', quantity: 1, rate: 0 })}>
            <Plus className="w-4 h-4 mr-1" /> Add Line Item
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Status</label>
            <select
              {...register('status')}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none"
            >
              <option value="unpaid">Unpaid</option>
              <option value="paid">Paid</option>
            </select>
            
            <label className="block text-sm font-medium text-foreground mb-1 mt-4">Notes</label>
            <textarea
              {...register('notes')}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none h-20 resize-none"
            />
          </div>

          <div className="bg-secondary/30 p-4 rounded-lg border border-secondary flex flex-col justify-end space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-secondary-foreground">Subtotal:</span>
              <span className="text-foreground font-medium">Rs. {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-secondary-foreground">Tax (%):</span>
              <input
                type="number"
                min="0"
                max="100"
                {...register('taxRate')}
                className="w-20 rounded-md border border-secondary bg-background px-2 py-1 text-right text-foreground focus:ring-2 focus:ring-primary outline-none"
              />
            </div>
            {tax > 0 && (
              <div className="flex justify-between text-sm text-secondary-foreground">
                <span>Tax Amount:</span>
                <span>Rs. {tax.toFixed(2)}</span>
              </div>
            )}
            <div className="border-t border-secondary my-2"></div>
            <div className="flex justify-between items-center">
              <span className="text-foreground font-semibold">Total:</span>
              <span className="text-xl font-bold text-primary">Rs. {total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6 border-t border-secondary pt-4">
          <Button type="button" variant="ghost" onClick={onCancel} disabled={isLoading}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>
            {invoice ? 'Update Invoice' : 'Save Invoice'}
          </Button>
        </div>
      </form>
    </Card>
  );
};
