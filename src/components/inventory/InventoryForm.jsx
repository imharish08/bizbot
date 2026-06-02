import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { X } from 'lucide-react';

export const InventoryForm = ({ item, onSubmit, onCancel, isLoading }) => {
  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    defaultValues: {
      name: '',
      sku: '',
      category: 'general',
      quantity: '',
      unit: 'pcs',
      costPrice: '',
      sellingPrice: '',
      reorderLevel: '5'
    }
  });

  useEffect(() => {
    if (item) {
      reset(item);
    } else {
      reset({
        name: '',
        sku: '',
        category: 'general',
        quantity: '',
        unit: 'pcs',
        costPrice: '',
        sellingPrice: '',
        reorderLevel: '5'
      });
    }
  }, [item, reset]);

  return (
    <Card glass className="relative animate-fade-in border-primary/20 shadow-primary/5">
      <button 
        onClick={onCancel}
        className="absolute right-4 top-4 text-secondary-foreground hover:text-foreground transition-colors"
      >
        <X className="w-5 h-5" />
      </button>
      
      <h3 className="text-lg font-bold text-foreground mb-4">
        {item ? 'Edit Product' : 'Add New Product'}
      </h3>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-1">Product Name *</label>
            <input
              type="text"
              {...register('name', { required: 'Name is required' })}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
            {errors.name && <p className="text-destructive text-xs mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">SKU</label>
            <input
              type="text"
              {...register('sku')}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Category</label>
            <input
              type="text"
              {...register('category')}
              placeholder="e.g. Electronics, Clothing"
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Quantity in Stock *</label>
            <input
              type="number"
              {...register('quantity', { 
                required: 'Quantity is required',
                min: { value: 0, message: 'Cannot be negative' }
              })}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
            {errors.quantity && <p className="text-destructive text-xs mt-1">{errors.quantity.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Unit</label>
            <select
              {...register('unit')}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none"
            >
              <option value="pcs">Pieces (pcs)</option>
              <option value="kg">Kilograms (kg)</option>
              <option value="ltr">Liters (ltr)</option>
              <option value="box">Boxes (box)</option>
              <option value="m">Meters (m)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Cost Price (₹) *</label>
            <input
              type="number"
              step="0.01"
              {...register('costPrice', { required: 'Cost price is required', min: 0 })}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
            {errors.costPrice && <p className="text-destructive text-xs mt-1">{errors.costPrice.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Selling Price (₹) *</label>
            <input
              type="number"
              step="0.01"
              {...register('sellingPrice', { required: 'Selling price is required', min: 0 })}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
            {errors.sellingPrice && <p className="text-destructive text-xs mt-1">{errors.sellingPrice.message}</p>}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-1">Reorder Level</label>
            <input
              type="number"
              {...register('reorderLevel', { min: 0 })}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none"
              placeholder="Alert when stock falls below this number"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <Button type="button" variant="ghost" onClick={onCancel} disabled={isLoading}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>
            {item ? 'Update Product' : 'Save Product'}
          </Button>
        </div>
      </form>
    </Card>
  );
};
