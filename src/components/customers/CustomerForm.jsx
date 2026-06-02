import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { X } from 'lucide-react';

export const CustomerForm = ({ customer, onSubmit, onCancel, isLoading }) => {
  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      address: '',
      gstNumber: '',
      notes: ''
    }
  });

  useEffect(() => {
    if (customer) {
      reset(customer);
    } else {
      reset({
        name: '',
        phone: '',
        email: '',
        address: '',
        gstNumber: '',
        notes: ''
      });
    }
  }, [customer, reset]);

  return (
    <Card glass className="relative animate-fade-in border-primary/20 shadow-primary/5">
      <button 
        onClick={onCancel}
        className="absolute right-4 top-4 text-secondary-foreground hover:text-foreground transition-colors"
      >
        <X className="w-5 h-5" />
      </button>
      
      <h3 className="text-lg font-bold text-foreground mb-4">
        {customer ? 'Edit Customer' : 'Add New Customer'}
      </h3>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-1">Full Name *</label>
            <input
              type="text"
              {...register('name', { required: 'Name is required' })}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
            {errors.name && <p className="text-destructive text-xs mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Phone Number</label>
            <input
              type="tel"
              {...register('phone')}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Email</label>
            <input
              type="email"
              {...register('email')}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-1">Address</label>
            <input
              type="text"
              {...register('address')}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-1">GST Number</label>
            <input
              type="text"
              {...register('gstNumber')}
              className="w-full rounded-md border border-secondary bg-background px-3 py-2 text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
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
            {customer ? 'Update Customer' : 'Save Customer'}
          </Button>
        </div>
      </form>
    </Card>
  );
};
