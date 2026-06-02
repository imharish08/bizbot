import React, { useState, useEffect, useCallback } from 'react';
import { InvoiceList } from '../components/invoices/InvoiceList';
import { InvoiceForm } from '../components/invoices/InvoiceForm';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { PlusCircle } from 'lucide-react';
import { invoicesService, customersService } from '../services/db';
import { useFirestore } from '../hooks/useFirestore';

export const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [nextInvoiceNumber, setNextInvoiceNumber] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const { execute, loading } = useFirestore();
  const [initialLoading, setInitialLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setInitialLoading(true);
    const [invRes, custRes, numRes] = await Promise.all([
      invoicesService.getAll(),
      customersService.getAll(),
      invoicesService.getNextInvoiceNumber()
    ]);
    
    if (invRes.success) setInvoices(invRes.data);
    if (custRes.success) setCustomers(custRes.data);
    if (numRes.success) setNextInvoiceNumber(numRes.data);
    
    setInitialLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenForm = (invoice = null) => {
    setEditingInvoice(invoice);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setEditingInvoice(null);
    setIsFormOpen(false);
  };

  const handleSubmit = async (data) => {
    let res;
    if (editingInvoice) {
      res = await execute(invoicesService.update(editingInvoice.id, data), true, 'Invoice updated');
    } else {
      res = await execute(invoicesService.add(data), true, 'Invoice created');
    }

    if (res !== null) {
      handleCloseForm();
      fetchData(); 
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this invoice?')) {
      const res = await execute(invoicesService.delete(id), true, 'Invoice deleted');
      if (res !== null) {
        fetchData();
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Invoices</h1>
          <p className="text-secondary-foreground text-sm">Create, manage and download PDF invoices.</p>
        </div>
        
        {!isFormOpen && (
          <Button onClick={() => handleOpenForm()}>
            <PlusCircle className="w-4 h-4 mr-2" />
            Create Invoice
          </Button>
        )}
      </div>

      {isFormOpen && (
        <InvoiceForm 
          invoice={editingInvoice} 
          customers={customers}
          nextInvoiceNumber={nextInvoiceNumber}
          onSubmit={handleSubmit} 
          onCancel={handleCloseForm} 
          isLoading={loading}
        />
      )}

      {!isFormOpen && (
        <div className="space-y-4">
          {initialLoading ? (
            <div className="space-y-4 mt-4">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
            </div>
          ) : (
            <InvoiceList 
              invoices={invoices} 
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
