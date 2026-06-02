import React from 'react';

export const Card = ({ children, className = '', glass = false, ...props }) => {
  return (
    <div 
      className={`rounded-2xl p-6 ${glass ? 'glass' : 'bg-card text-card-foreground shadow-sm border border-secondary'} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
