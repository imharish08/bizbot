import React from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Edit2, Trash2, Package, Tag, AlertTriangle } from 'lucide-react';

export const InventoryCard = ({ item, onEdit, onDelete }) => {
  const isLowStock = Number(item.quantity) <= Number(item.reorderLevel);

  return (
    <Card className={`flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-primary/50 transition-colors ${isLowStock ? 'border-warning/50 bg-warning/5' : ''}`}>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <h4 className="font-semibold text-foreground text-lg">{item.name}</h4>
          {isLowStock && (
            <span className="flex items-center text-xs font-medium text-orange-500 bg-orange-500/10 px-2 py-0.5 rounded-full">
              <AlertTriangle className="w-3 h-3 mr-1" /> Low Stock
            </span>
          )}
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 text-sm text-secondary-foreground">
          {item.sku && (
            <p className="flex items-center"><Tag className="w-3.5 h-3.5 mr-2 text-primary" /> SKU: {item.sku}</p>
          )}
          {item.category && (
            <p className="flex items-center capitalize"><Package className="w-3.5 h-3.5 mr-2 text-primary" /> {item.category.replace('_', ' ')}</p>
          )}
          <p className="sm:col-span-2">
            Cost: {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.costPrice || 0)} | 
            Selling: {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.sellingPrice || 0)}
          </p>
        </div>
      </div>
      
      <div className="flex flex-col items-end gap-2 w-full md:w-auto">
        <div className="text-right">
          <p className="text-xs text-secondary-foreground uppercase tracking-wider mb-1">In Stock</p>
          <span className={`text-2xl font-bold ${isLowStock ? 'text-orange-500' : 'text-foreground'}`}>
            {item.quantity} <span className="text-sm font-normal text-secondary-foreground">{item.unit}</span>
          </span>
        </div>
        <div className="flex gap-2 w-full justify-end mt-2">
          <Button variant="ghost" size="icon" onClick={() => onEdit(item)}>
            <Edit2 className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => onDelete(item.id)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
};
