export const generateWhatsAppLink = (phone, message) => {
  if (!phone) return null;
  // Remove non-numeric characters from phone
  const cleanPhone = phone.replace(/\D/g, '');
  // Prefix with 91 if it's a 10 digit Indian number without country code
  const finalPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${finalPhone}?text=${encodedMessage}`;
};

export const createInvoiceMessage = (invoice, customer) => {
  const customerName = customer?.name || 'Customer';
  return `Hello ${customerName},

This is a summary of your recent invoice (${invoice.invoiceNumber}) from BizBot.

*Total Amount:* Rs. ${Number(invoice.total).toFixed(2)}
*Status:* ${invoice.status === 'paid' ? 'Paid ✅' : 'Unpaid ⏳'}
*Due Date:* ${new Date(invoice.dueDate).toLocaleDateString()}

Please find your items below:
${invoice.items.map(item => `- ${item.description} (Qty: ${item.quantity}) - Rs. ${(item.rate * item.quantity).toFixed(2)}`).join('\n')}

Thank you for your business!`;
};

export const createPaymentReminderMessage = (invoice, customer) => {
  const customerName = customer?.name || 'Customer';
  return `Hello ${customerName},

This is a friendly reminder from BizBot that your invoice (${invoice.invoiceNumber}) for *Rs. ${Number(invoice.total).toFixed(2)}* is currently overdue. 

Please let us know if you have any questions or need assistance with the payment.

Thank you!`;
};

export const openWhatsApp = (phone, message) => {
  const link = generateWhatsAppLink(phone, message);
  if (link) {
    window.open(link, '_blank', 'noopener,noreferrer');
    return true;
  }
  return false;
};
