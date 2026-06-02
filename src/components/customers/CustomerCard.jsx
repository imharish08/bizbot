import React from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Edit2, Trash2, Phone, Mail, MapPin, Receipt } from 'lucide-react';

export const CustomerCard = ({ customer, onEdit, onDelete }) => {
  return (
    <Card className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-primary/50 transition-colors">
      <div className="flex-1">
        <h4 className="font-semibold text-foreground text-lg">{customer.name}</h4>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 text-sm text-secondary-foreground">
          {customer.phone && (
            <p className="flex items-center"><Phone className="w-3.5 h-3.5 mr-2 text-primary" /> {customer.phone}</p>
          )}
          {customer.email && (
            <p className="flex items-center"><Mail className="w-3.5 h-3.5 mr-2 text-primary" /> {customer.email}</p>
          )}
          {customer.address && (
            <p className="flex items-center sm:col-span-2"><MapPin className="w-3.5 h-3.5 mr-2 text-primary" /> {customer.address}</p>
          )}
          {customer.gstNumber && (
            <p className="flex items-center sm:col-span-2"><Receipt className="w-3.5 h-3.5 mr-2 text-primary" /> GST: {customer.gstNumber}</p>
          )}
        </div>
      </div>
      
      <div className="flex flex-col items-end gap-2 w-full md:w-auto">
        <div className="text-right">
          <p className="text-xs text-secondary-foreground uppercase tracking-wider mb-1">Total Spent</p>
          <span className="text-xl font-bold text-foreground">
            {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(customer.total_spent || 0)}
          </span>
        </div>
        <div className="flex gap-2 w-full justify-end mt-2">
          <Button variant="ghost" size="icon" onClick={() => onEdit(customer)}>
            <Edit2 className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => onDelete(customer.id)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
};
