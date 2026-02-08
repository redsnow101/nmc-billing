export interface Customer {
    id: string;
    name: string;
    phone: string;
    address?: string;
    totalDue: number;
    createdAt: string;
}

export type TransactionType = 'BILL' | 'PAYMENT';
export type PaymentMethod = 'CASH' | 'ONLINE' | 'UPI' | 'OTHER';

export interface TransactionItem {
    id: string;
    name: string;
    quantity: number;
    price: number;
}

export interface Transaction {
    id: string;
    customerId: string;
    type: TransactionType;
    amount: number;
    date: string;
    description?: string;
    status: 'PAID' | 'PENDING' | 'PARTIAL';
    items?: TransactionItem[];
    paymentMethod?: PaymentMethod;
}
