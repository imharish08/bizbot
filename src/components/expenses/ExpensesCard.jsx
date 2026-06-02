import React from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Edit2, Trash2, Camera } from 'lucide-react';
import { format } from 'date-fns';

export const ExpensesCard = ({ expense, onEdit, onDelete }) => {
  return (
    <Card className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-destructive/50 transition-colors">
      <div>
        <h4 className="font-semibold text-foreground text-lg">{expense.description}</h4>
        <div className="text-sm text-secondary-foreground space-y-1 mt-1">
          <p>Date: {format(new Date(expense.date || expense.createdAt?.toDate?.() || new Date()), 'PP')}</p>
          <p className="capitalize">Category: {expense.category?.replace('_', ' ')}</p>
          {expense.receiptPhoto && (
            <p className="flex items-center text-primary"><Camera className="w-3 h-3 mr-1" /> Receipt attached</p>
          )}
        </div>
      </div>
      
      <div className="flex flex-col items-end gap-2 w-full md:w-auto">
        <span className="text-xl font-bold text-destructive">
          -{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(expense.amount)}
        </span>
        <div className="flex gap-2 w-full justify-end">
          <Button variant="ghost" size="icon" onClick={() => onEdit(expense)}>
            <Edit2 className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => onDelete(expense.id)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
};
