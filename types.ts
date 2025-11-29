export enum InvoiceStatus {
  DRAFT = 'Draft',
  PENDING = 'Pending',
  PAID = 'Paid',
  OVERDUE = 'Overdue'
}

export enum PaymentMethod {
  BANK_TRANSFER = 'Bank Transfer',
  CASH = 'Cash',
  CREDIT_CARD = 'Credit Card',
  DEBIT_CARD = 'Debit Card',
  PAYPAL = 'PayPal',
  CHECK = 'Check',
  OTHER = 'Other'
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  price: number;
}

export interface BusinessProfile {
  name: string;
  email: string;
  address: string;
  phone: string;
  logoUrl?: string;
  website?: string;
}

export interface ClientProfile {
  name: string;
  email: string;
  address: string;
}

export interface PaymentRecord {
  id: string;
  date: string;
  amount: number;
  method: PaymentMethod | string;
  note?: string;
}

export interface InvoiceTheme {
  primaryColor: string;
  fontFamily: string; // 'Inter', 'Playfair Display', 'Lato'
}

export interface Invoice {
  id: string;
  number: string;
  date: string;
  dueDate: string;
  status: InvoiceStatus;
  
  from: BusinessProfile;
  to: ClientProfile;
  
  items: LineItem[];
  
  notes: string;
  terms: string;
  paymentInfo: string; // Bank details or payment instructions
  
  taxRate: number;
  discount: number; // Flat amount
  
  signature?: string; // Data URL of signature image or text
  signatureDate?: string;
  
  payments: PaymentRecord[];
  
  theme: InvoiceTheme;
}

export const EMPTY_INVOICE: Invoice = {
  id: '',
  number: 'INV-001',
  date: new Date().toISOString().split('T')[0],
  dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  status: InvoiceStatus.DRAFT,
  from: {
    name: 'Marble Beauty & Spa',
    email: 'info@marblespa.com',
    address: 'Grand Avenue, 29102\nCountry +00 000 000',
    phone: '+00 000 000',
    website: 'www.marblespa.com'
  },
  to: {
    name: 'Business Company 123',
    email: 'accounts@client.com',
    address: '456 Client Lane, Innovation Park, CA 94000'
  },
  items: [
    { id: '1', description: 'Service description', quantity: 1, price: 100.00 },
    { id: '2', description: 'Service description', quantity: 1, price: 50.00 },
    { id: '3', description: 'Service description', quantity: 1, price: 75.00 },
  ],
  notes: 'Thank you for your business!',
  terms: 'The origins of the first constellations date back to their beliefs, experiences, creation, or mythology.',
  paymentInfo: 'By Bank London State Bank LN34 00\n1258 99 6874 15587',
  taxRate: 0,
  discount: 0,
  payments: [],
  theme: {
    primaryColor: '#00897B', // Teal color from image
    fontFamily: 'Inter',
  }
};