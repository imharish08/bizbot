import React, { useState, useMemo } from 'react';
import { InventoryCard } from './InventoryCard';
import { Search } from 'lucide-react';

export const InventoryList = ({ items, onEdit, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name-asc');
  const [filterLowStock, setFilterLowStock] = useState(false);

  const filteredAndSorted = useMemo(() => {
    let result = items.filter(item => 
      item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filterLowStock) {
      result = result.filter(item => Number(item.quantity) <= Number(item.reorderLevel));
    }

    result.sort((a, b) => {
      switch (sortBy) {
        case 'name-asc': return a.name.localeCompare(b.name);
        case 'name-desc': return b.name.localeCompare(a.name);
        case 'qty-desc': return Number(b.quantity) - Number(a.quantity);
        case 'qty-asc': return Number(a.quantity) - Number(b.quantity);
        default: return 0;
      }
    });

    return result;
  }, [items, searchTerm, sortBy, filterLowStock]);

  if (items.length === 0) {
    return (
      <div className="text-center py-12 px-4 border border-dashed border-secondary rounded-xl glass animate-fade-in">
        <div className="w-16 h-16 mx-auto bg-primary/20 text-primary rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-foreground mb-2">Inventory is empty</h3>
        <p className="text-secondary-foreground text-sm">Add your first product to start managing stock.</p>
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
            placeholder="Search by name, SKU or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-md border border-secondary bg-background text-foreground focus:ring-2 focus:ring-primary outline-none"
          />
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => setFilterLowStock(!filterLowStock)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors border ${
              filterLowStock 
                ? 'bg-orange-500/20 text-orange-500 border-orange-500/50' 
                : 'bg-background text-secondary-foreground border-secondary hover:bg-secondary'
            }`}
          >
            Low Stock Only
          </button>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="py-2 px-4 rounded-md border border-secondary bg-background text-foreground focus:ring-2 focus:ring-primary outline-none"
          >
            <option value="name-asc">Name (A-Z)</option>
            <option value="name-desc">Name (Z-A)</option>
            <option value="qty-desc">Highest Quantity</option>
            <option value="qty-asc">Lowest Quantity</option>
          </select>
        </div>
      </div>

      {filteredAndSorted.length === 0 ? (
        <p className="text-center text-secondary-foreground py-8">No products found matching your criteria.</p>
      ) : (
        <div className="space-y-4">
          {filteredAndSorted.map(item => (
            <InventoryCard 
              key={item.id} 
              item={item} 
              onEdit={onEdit} 
              onDelete={onDelete} 
            />
          ))}
        </div>
      )}
    </div>
  );
};
