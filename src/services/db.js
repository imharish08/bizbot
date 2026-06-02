import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  getDoc, 
  query, 
  where, 
  orderBy, 
  serverTimestamp, 
  limit,
  increment
} from 'firebase/firestore';
import { db } from './firebase';

const createResponse = (success, data = null, error = null) => ({ success, data, error });

const handleAsync = async (promise) => {
  try {
    const data = await promise;
    return createResponse(true, data);
  } catch (error) {
    console.error("Firestore Error:", error);
    return createResponse(false, null, error.message);
  }
};

export const customersService = {
  add: (data) => handleAsync(addDoc(collection(db, 'customers'), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })),
  update: (id, data) => handleAsync(updateDoc(doc(db, 'customers', id), { ...data, updatedAt: serverTimestamp() })),
  delete: (id) => handleAsync(deleteDoc(doc(db, 'customers', id))),
  getAll: async () => {
    return handleAsync((async () => {
      const q = query(collection(db, 'customers'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    })());
  },
  getById: async (id) => {
    return handleAsync((async () => {
      const docSnap = await getDoc(doc(db, 'customers', id));
      return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null;
    })());
  }
};

export const salesService = {
  add: (data) => handleAsync(addDoc(collection(db, 'sales'), { ...data, createdAt: serverTimestamp() })),
  update: (id, data) => handleAsync(updateDoc(doc(db, 'sales', id), { ...data, updatedAt: serverTimestamp() })),
  delete: (id) => handleAsync(deleteDoc(doc(db, 'sales', id))),
  getByDateRange: async (startDate, endDate) => {
    return handleAsync((async () => {
      const q = query(
        collection(db, 'sales'),
        where('date', '>=', startDate),
        where('date', '<=', endDate),
        orderBy('date', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    })());
  },
  getTodayTotal: async () => {
    return handleAsync((async () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const q = query(collection(db, 'sales'), where('date', '>=', today.toISOString()));
      const snapshot = await getDocs(q);
      return snapshot.docs.reduce((total, doc) => total + (Number(doc.data().amount) || 0), 0);
    })());
  }
};

export const expensesService = {
  add: (data) => handleAsync(addDoc(collection(db, 'expenses'), { ...data, createdAt: serverTimestamp() })),
  update: (id, data) => handleAsync(updateDoc(doc(db, 'expenses', id), { ...data, updatedAt: serverTimestamp() })),
  delete: (id) => handleAsync(deleteDoc(doc(db, 'expenses', id))),
  getByDateRange: async (startDate, endDate) => {
    return handleAsync((async () => {
      const q = query(
        collection(db, 'expenses'),
        where('date', '>=', startDate),
        where('date', '<=', endDate),
        orderBy('date', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    })());
  },
  getMonthTotal: async () => {
    return handleAsync((async () => {
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);
      const q = query(collection(db, 'expenses'), where('date', '>=', startOfMonth.toISOString()));
      const snapshot = await getDocs(q);
      return snapshot.docs.reduce((total, doc) => total + (Number(doc.data().amount) || 0), 0);
    })());
  }
};

export const inventoryService = {
  add: (data) => handleAsync(addDoc(collection(db, 'inventory'), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })),
  update: (id, data) => handleAsync(updateDoc(doc(db, 'inventory', id), { ...data, updatedAt: serverTimestamp() })),
  delete: (id) => handleAsync(deleteDoc(doc(db, 'inventory', id))),
  getAll: async () => {
    return handleAsync((async () => {
      const q = query(collection(db, 'inventory'), orderBy('name', 'asc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    })());
  },
  adjustStock: (id, quantityChange) => handleAsync(updateDoc(doc(db, 'inventory', id), { 
    quantity: increment(quantityChange), 
    updatedAt: serverTimestamp() 
  })),
  getLowStock: async () => {
    return handleAsync((async () => {
      const q = query(collection(db, 'inventory'), orderBy('quantity'));
      const snapshot = await getDocs(q);
      return snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(item => item.quantity <= (item.reorderLevel || 0));
    })());
  }
};

export const invoicesService = {
  add: (data) => handleAsync(addDoc(collection(db, 'invoices'), { ...data, createdAt: serverTimestamp() })),
  update: (id, data) => handleAsync(updateDoc(doc(db, 'invoices', id), { ...data, updatedAt: serverTimestamp() })),
  delete: (id) => handleAsync(deleteDoc(doc(db, 'invoices', id))),
  getAll: async () => {
    return handleAsync((async () => {
      const q = query(collection(db, 'invoices'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    })());
  },
  getByCustomer: async (customerId) => {
    return handleAsync((async () => {
      const q = query(collection(db, 'invoices'), where('customerId', '==', customerId), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    })());
  },
  getNextInvoiceNumber: async () => {
    return handleAsync((async () => {
      const q = query(collection(db, 'invoices'), orderBy('createdAt', 'desc'), limit(1));
      const snapshot = await getDocs(q);
      if (snapshot.empty) return 'INV-2024-0001';
      
      const lastInvoice = snapshot.docs[0].data();
      const lastNumber = parseInt(lastInvoice.invoiceNumber?.split('-')[2] || '0');
      const nextNumber = String(lastNumber + 1).padStart(4, '0');
      const year = new Date().getFullYear();
      return `INV-${year}-${nextNumber}`;
    })());
  }
};

export const productsService = {
  add: (data) => handleAsync(addDoc(collection(db, 'products'), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })),
  update: (id, data) => handleAsync(updateDoc(doc(db, 'products', id), { ...data, updatedAt: serverTimestamp() })),
  delete: (id) => handleAsync(deleteDoc(doc(db, 'products', id))),
  getAll: async () => {
    return handleAsync((async () => {
      const q = query(collection(db, 'products'), orderBy('name', 'asc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    })());
  }
};
