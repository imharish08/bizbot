import React from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Edit2, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

export const SalesCard = ({ sale, onEdit, onDelete }) => {
  return (
    <Card className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-primary/50 transition-colors">
      <div>
        <h4 className="font-semibold text-foreground text-lg">{sale.description}</h4>
        <div className="text-sm text-secondary-foreground space-y-1 mt-1">
          <p>Date: {format(new Date(sale.date || sale.createdAt?.toDate?.() || new Date()), 'PP')}</p>
          {sale.customer && <p>Customer: {sale.customer}</p>}
          <p className="capitalize">Payment: {sale.paymentMethod?.replace('_', ' ')}</p>
        </div>
      </div>
      
      <div className="flex flex-col items-end gap-2 w-full md:w-auto">
        <span className="text-xl font-bold text-primary">
          {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(sale.amount)}
        </span>
        <div className="flex gap-2 w-full justify-end">
          <Button variant="ghost" size="icon" onClick={() => onEdit(sale)}>
            <Edit2 className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => onDelete(sale.id)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
};
