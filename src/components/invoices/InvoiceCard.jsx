import React from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Download, FileText, Trash2, Edit2, AlertCircle, MessageCircle } from 'lucide-react';
import { format } from 'date-fns';
import { generateInvoicePDF } from '../../utils/pdfGenerator';
import { createInvoiceMessage, createPaymentReminderMessage, openWhatsApp } from '../../services/whatsapp';
import { Badge } from '../ui/Badge';
import toast from 'react-hot-toast';

export const InvoiceCard = ({ invoice, customer, onEdit, onDelete }) => {
  const isPaid = invoice.status === 'paid';
  const isOverdue = invoice.status === 'unpaid' && new Date(invoice.dueDate) < new Date();

  const handleDownload = () => {
    generateInvoicePDF(invoice, customer);
  };

  const handleWhatsApp = () => {
    if (!customer?.phone) {
      toast.error('Customer has no phone number saved.');
      return;
    }
    const message = isOverdue 
      ? createPaymentReminderMessage(invoice, customer)
      : createInvoiceMessage(invoice, customer);
    
    const success = openWhatsApp(customer.phone, message);
    if (!success) toast.error('Failed to open WhatsApp');
  };

  return (
    <Card className={`flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-primary/50 transition-colors ${isOverdue ? 'border-destructive/50' : ''}`}>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          <h4 className="font-semibold text-foreground text-lg">{invoice.invoiceNumber}</h4>
          <Badge variant={isPaid ? 'primary' : (isOverdue ? 'destructive' : 'secondary')} className="text-xs ml-2">
            {isPaid ? 'Paid' : (isOverdue ? 'Overdue' : 'Unpaid')}
          </Badge>
        </div>
        
        <div className="text-sm text-secondary-foreground space-y-1 mt-2">
          <p>Customer: {customer?.name || 'Walk-in Customer'}</p>
          <p>Date: {format(new Date(invoice.date || new Date()), 'PP')}</p>
          {isOverdue && (
            <p className="flex items-center text-destructive"><AlertCircle className="w-3 h-3 mr-1" /> Due: {format(new Date(invoice.dueDate), 'PP')}</p>
          )}
        </div>
      </div>
      
      <div className="flex flex-col items-end gap-2 w-full md:w-auto">
        <span className="text-xl font-bold text-foreground">
          {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(invoice.total || 0)}
        </span>
        <div className="flex gap-2 w-full justify-end mt-2">
          <Button variant="secondary" size="icon" onClick={handleWhatsApp} title="Send via WhatsApp">
            <MessageCircle className="w-4 h-4 text-primary" />
          </Button>
          <Button variant="secondary" size="icon" onClick={handleDownload} title="Download PDF">
            <Download className="w-4 h-4 text-primary" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => onEdit(invoice)}>
            <Edit2 className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => onDelete(invoice.id)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
};

