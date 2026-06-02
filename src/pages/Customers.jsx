import React, { useState, useEffect, useCallback } from 'react';
import { CustomerList } from '../components/customers/CustomerList';
import { CustomerForm } from '../components/customers/CustomerForm';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { PlusCircle } from 'lucide-react';
import { customersService } from '../services/db';
import { useFirestore } from '../hooks/useFirestore';

export const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const { execute, loading } = useFirestore();
  const [initialLoading, setInitialLoading] = useState(true);

  const fetchCustomers = useCallback(async () => {
    setInitialLoading(true);
    const res = await customersService.getAll();
    if (res.success) {
      setCustomers(res.data);
    }
    setInitialLoading(false);
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleOpenForm = (customer = null) => {
    setEditingCustomer(customer);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setEditingCustomer(null);
    setIsFormOpen(false);
  };

  const handleSubmit = async (data) => {
    let res;
    if (editingCustomer) {
      res = await execute(customersService.update(editingCustomer.id, data), true, 'Customer updated successfully');
    } else {
      res = await execute(customersService.add({ ...data, total_spent: 0 }), true, 'Customer added successfully');
    }

    if (res !== null) {
      handleCloseForm();
      fetchCustomers(); 
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      const res = await execute(customersService.delete(id), true, 'Customer deleted');
      if (res !== null) {
        fetchCustomers();
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Customers</h1>
          <p className="text-secondary-foreground text-sm">Manage your clients and their contact details.</p>
        </div>
        
        {!isFormOpen && (
          <Button onClick={() => handleOpenForm()}>
            <PlusCircle className="w-4 h-4 mr-2" />
            Add Customer
          </Button>
        )}
      </div>

      {isFormOpen && (
        <CustomerForm 
          customer={editingCustomer} 
          onSubmit={handleSubmit} 
          onCancel={handleCloseForm} 
          isLoading={loading}
        />
      )}

      {!isFormOpen && (
        <div className="space-y-4">
          {initialLoading ? (
            <div className="space-y-4 mt-4">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-28 w-full rounded-xl" />)}
            </div>
          ) : (
            <CustomerList 
              customers={customers} 
              onEdit={handleOpenForm} 
              onDelete={handleDelete} 
            />
          )}
        </div>
      )}
    </div>
  );
};
