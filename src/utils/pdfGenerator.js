import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { format } from 'date-fns';

export const generateInvoicePDF = (invoice, customer) => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(20);
  doc.text('INVOICE', 14, 22);
  
  doc.setFontSize(10);
  doc.text(`Invoice Number: ${invoice.invoiceNumber}`, 14, 32);
  doc.text(`Date: ${format(new Date(invoice.date || new Date()), 'PP')}`, 14, 38);
  doc.text(`Due Date: ${format(new Date(invoice.dueDate || new Date()), 'PP')}`, 14, 44);

  // Business Info (Mocked for now)
  doc.setFontSize(12);
  doc.text('BizBot', 140, 22);
  doc.setFontSize(10);
  doc.text('123 Tech Street', 140, 28);
  doc.text('Bangalore, India 560001', 140, 34);

  // Customer Info
  doc.setFontSize(12);
  doc.text('Bill To:', 14, 55);
  doc.setFontSize(10);
  if (customer) {
    doc.text(customer.name, 14, 62);
    if (customer.address) doc.text(customer.address, 14, 68);
    if (customer.phone) doc.text(customer.phone, 14, 74);
    if (customer.gstNumber) doc.text(`GST: ${customer.gstNumber}`, 14, 80);
  } else {
    doc.text('Walk-in Customer', 14, 62);
  }

  // Items Table
  const tableBody = invoice.items.map(item => [
    item.description,
    item.quantity,
    `Rs. ${Number(item.rate).toFixed(2)}`,
    `Rs. ${(Number(item.quantity) * Number(item.rate)).toFixed(2)}`
  ]);

  doc.autoTable({
    startY: 90,
    head: [['Description', 'Quantity', 'Rate', 'Amount']],
    body: tableBody,
    theme: 'striped',
    headStyles: { fillColor: [0, 168, 132] } // primary color
  });

  const finalY = doc.lastAutoTable.finalY || 90;

  // Totals
  doc.text('Subtotal:', 140, finalY + 10);
  doc.text(`Rs. ${Number(invoice.subtotal).toFixed(2)}`, 170, finalY + 10);
  
  if (invoice.tax) {
    doc.text(`Tax (${invoice.taxRate}%):`, 140, finalY + 18);
    doc.text(`Rs. ${Number(invoice.tax).toFixed(2)}`, 170, finalY + 18);
  }

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Total:', 140, finalY + 28);
  doc.text(`Rs. ${Number(invoice.total).toFixed(2)}`, 170, finalY + 28);

  // Footer
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  if (invoice.notes) {
    doc.text('Notes:', 14, finalY + 40);
    doc.text(invoice.notes, 14, finalY + 46, { maxWidth: 100 });
  }

  doc.text('Thank you for your business!', 14, 280);

  // Save the PDF
  doc.save(`${invoice.invoiceNumber}.pdf`);
};
