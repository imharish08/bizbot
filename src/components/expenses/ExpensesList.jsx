import React, { useState, useMemo } from 'react';
import { ExpensesCard } from './ExpensesCard';
import { Search } from 'lucide-react';

export const ExpensesList = ({ expenses, onEdit, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date-desc');

  const filteredAndSorted = useMemo(() => {
    let result = expenses.filter(expense => 
      expense.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      expense.category?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    result.sort((a, b) => {
      const dateA = new Date(a.date || a.createdAt?.toDate?.() || new Date());
      const dateB = new Date(b.date || b.createdAt?.toDate?.() || new Date());

      switch (sortBy) {
        case 'date-desc': return dateB - dateA;
        case 'date-asc': return dateA - dateB;
        case 'amount-desc': return b.amount - a.amount;
        case 'amount-asc': return a.amount - b.amount;
        default: return 0;
      }
    });

    return result;
  }, [expenses, searchTerm, sortBy]);

  if (expenses.length === 0) {
    return (
      <div className="text-center py-12 px-4 border border-dashed border-secondary rounded-xl glass animate-fade-in">
        <div className="w-16 h-16 mx-auto bg-destructive/20 text-destructive rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-foreground mb-2">No expenses found</h3>
        <p className="text-secondary-foreground text-sm">Start by logging your first expense transaction.</p>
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
            placeholder="Search by description or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-md border border-secondary bg-background text-foreground focus:ring-2 focus:ring-destructive outline-none"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="py-2 px-4 rounded-md border border-secondary bg-background text-foreground focus:ring-2 focus:ring-destructive outline-none sm:w-48"
        >
          <option value="date-desc">Newest First</option>
          <option value="date-asc">Oldest First</option>
          <option value="amount-desc">Highest Amount</option>
          <option value="amount-asc">Lowest Amount</option>
        </select>
      </div>

      {filteredAndSorted.length === 0 ? (
        <p className="text-center text-secondary-foreground py-8">No results match your search.</p>
      ) : (
        <div className="space-y-4">
          {filteredAndSorted.map(expense => (
            <ExpensesCard 
              key={expense.id} 
              expense={expense} 
              onEdit={onEdit} 
              onDelete={onDelete} 
            />
          ))}
        </div>
      )}
    </div>
  );
};
