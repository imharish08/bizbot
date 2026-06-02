import React, { useState, useMemo } from 'react';
import { CustomerCard } from './CustomerCard';
import { Search } from 'lucide-react';

export const CustomerList = ({ customers, onEdit, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name-asc');

  const filteredAndSorted = useMemo(() => {
    let result = customers.filter(c => 
      c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone?.includes(searchTerm) ||
      c.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    result.sort((a, b) => {
      switch (sortBy) {
        case 'name-asc': return a.name.localeCompare(b.name);
        case 'name-desc': return b.name.localeCompare(a.name);
        case 'spent-desc': return (b.total_spent || 0) - (a.total_spent || 0);
        case 'spent-asc': return (a.total_spent || 0) - (b.total_spent || 0);
        default: return 0;
      }
    });

    return result;
  }, [customers, searchTerm, sortBy]);

  if (customers.length === 0) {
    return (
      <div className="text-center py-12 px-4 border border-dashed border-secondary rounded-xl glass animate-fade-in">
        <div className="w-16 h-16 mx-auto bg-primary/20 text-primary rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-foreground mb-2">No customers yet</h3>
        <p className="text-secondary-foreground text-sm">Add your first customer to start tracking them.</p>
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
            placeholder="Search by name, phone or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-md border border-secondary bg-background text-foreground focus:ring-2 focus:ring-primary outline-none"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="py-2 px-4 rounded-md border border-secondary bg-background text-foreground focus:ring-2 focus:ring-primary outline-none sm:w-48"
        >
          <option value="name-asc">Name (A-Z)</option>
          <option value="name-desc">Name (Z-A)</option>
          <option value="spent-desc">Highest Spent</option>
          <option value="spent-asc">Lowest Spent</option>
        </select>
      </div>

      {filteredAndSorted.length === 0 ? (
        <p className="text-center text-secondary-foreground py-8">No results match your search.</p>
      ) : (
        <div className="space-y-4">
          {filteredAndSorted.map(customer => (
            <CustomerCard 
              key={customer.id} 
              customer={customer} 
              onEdit={onEdit} 
              onDelete={onDelete} 
            />
          ))}
        </div>
      )}
    </div>
  );
};
