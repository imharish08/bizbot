import React, { useState, useMemo } from 'react';
import { InvoiceCard } from './InvoiceCard';
import { Search } from 'lucide-react';

export const InvoiceList = ({ invoices, customers, onEdit, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const filteredInvoices = useMemo(() => {
    let result = invoices.filter(inv => 
      inv.invoiceNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customers.find(c => c.id === inv.customerId)?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filterStatus !== 'all') {
      result = result.filter(inv => inv.status === filterStatus);
    }

    return result.sort((a, b) => new Date(b.createdAt?.toDate?.() || new Date()) - new Date(a.createdAt?.toDate?.() || new Date()));
  }, [invoices, customers, searchTerm, filterStatus]);

  if (invoices.length === 0) {
    return (
      <div className="text-center py-12 px-4 border border-dashed border-secondary rounded-xl glass animate-fade-in">
        <div className="w-16 h-16 mx-auto bg-primary/20 text-primary rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-foreground mb-2">No invoices created</h3>
        <p className="text-secondary-foreground text-sm">Create your first professional invoice.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-foreground" />
          <input
            type="text"
            placeholder="Search by invoice number or customer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-md border border-secondary bg-background text-foreground focus:ring-2 focus:ring-primary outline-none"
          />
        </div>
        
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="py-2 px-4 rounded-md border border-secondary bg-background text-foreground focus:ring-2 focus:ring-primary outline-none sm:w-48"
        >
          <option value="all">All Status</option>
          <option value="unpaid">Unpaid</option>
          <option value="paid">Paid</option>
        </select>
      </div>

      {filteredInvoices.length === 0 ? (
        <p className="text-center text-secondary-foreground py-8">No invoices match your search.</p>
      ) : (
        <div className="space-y-4">
          {filteredInvoices.map(invoice => (
            <InvoiceCard 
              key={invoice.id} 
              invoice={invoice} 
              customer={customers.find(c => c.id === invoice.customerId)}
              onEdit={onEdit} 
              onDelete={onDelete} 
            />
          ))}
        </div>
      )}
    </div>
  );
};
