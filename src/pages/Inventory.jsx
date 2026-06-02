import React, { useState, useEffect, useCallback } from 'react';
import { InventoryList } from '../components/inventory/InventoryList';
import { InventoryForm } from '../components/inventory/InventoryForm';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { PlusCircle } from 'lucide-react';
import { inventoryService } from '../services/db';
import { useFirestore } from '../hooks/useFirestore';

export const Inventory = () => {
  const [items, setItems] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const { execute, loading } = useFirestore();
  const [initialLoading, setInitialLoading] = useState(true);

  const fetchInventory = useCallback(async () => {
    setInitialLoading(true);
    const res = await inventoryService.getAll();
    if (res.success) {
      setItems(res.data);
    }
    setInitialLoading(false);
  }, []);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const handleOpenForm = (item = null) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setEditingItem(null);
    setIsFormOpen(false);
  };

  const handleSubmit = async (data) => {
    const itemData = {
      ...data,
      quantity: Number(data.quantity),
      costPrice: Number(data.costPrice),
      sellingPrice: Number(data.sellingPrice),
      reorderLevel: Number(data.reorderLevel)
    };

    let res;
    if (editingItem) {
      res = await execute(inventoryService.update(editingItem.id, itemData), true, 'Product updated successfully');
    } else {
      res = await execute(inventoryService.add(itemData), true, 'Product added successfully');
    }

    if (res !== null) {
      handleCloseForm();
      fetchInventory(); 
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      const res = await execute(inventoryService.delete(id), true, 'Product deleted');
      if (res !== null) {
        fetchInventory();
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Inventory</h1>
          <p className="text-secondary-foreground text-sm">Manage your products, stock levels, and pricing.</p>
        </div>
        
        {!isFormOpen && (
          <Button onClick={() => handleOpenForm()}>
            <PlusCircle className="w-4 h-4 mr-2" />
            Add Product
          </Button>
        )}
      </div>

      {isFormOpen && (
        <InventoryForm 
          item={editingItem} 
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
            <InventoryList 
              items={items} 
              onEdit={handleOpenForm} 
              onDelete={handleDelete} 
            />
          )}
        </div>
      )}
    </div>
  );
};
