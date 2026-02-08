
import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { Customer, Transaction } from '../types';

interface AppState {
    customers: Customer[];
    transactions: Transaction[];
    loading: boolean;
    error: string | null;
    fetchData: () => Promise<void>;
    addCustomer: (customer: Omit<Customer, 'id' | 'createdAt' | 'totalDue'>) => Promise<void>;
    updateCustomer: (id: string, updates: Partial<Customer>) => Promise<void>;
    deleteCustomer: (id: string) => Promise<void>;
    addTransaction: (transaction: Omit<Transaction, 'id' | 'status'> & { status?: Transaction['status'] }) => Promise<void>;
    deleteTransaction: (id: string) => Promise<void>;
    getCustomer: (id: string) => Customer | undefined;
    getCustomerTransactions: (customerId: string) => Transaction[];
    recalculateCustomerDue: (customerId: string) => Promise<void>;
}

export const useStore = create<AppState>()((set, get) => ({
    customers: [],
    transactions: [],
    loading: false,
    error: null,

    fetchData: async () => {
        set({ loading: true, error: null });
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('User not authenticated');

            const { data: customers, error: customersError } = await supabase
                .from('customers')
                .select('*')
                .eq('user_id', user.id);

            if (customersError) throw customersError;

            const { data: transactions, error: transactionsError } = await supabase
                .from('transactions')
                .select('*')
                .eq('user_id', user.id);

            if (transactionsError) throw transactionsError;

            // map snake_case to camelCase
            const formattedCustomers: Customer[] = (customers || []).map(c => ({
                id: c.id,
                name: c.name,
                phone: c.mobile, // mapping mobile to phone
                address: c.address,
                totalDue: c.total_due,
                createdAt: c.created_at
            }));

            const formattedTransactions: Transaction[] = (transactions || []).map(t => ({
                id: t.id,
                customerId: t.customer_id,
                type: t.type,
                amount: t.amount,
                date: t.date,
                description: t.description,
                status: t.status,
                items: t.items, // assuming jsonb
                paymentMethod: t.payment_method
            }));

            set({
                customers: formattedCustomers,
                transactions: formattedTransactions,
                loading: false
            });


        } catch (error: any) {
            console.error('Error fetching data:', error);
            set({ error: error.message, loading: false });
        }
    },

    addCustomer: async (customerData) => {
        set({ loading: true, error: null });
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('User not authenticated');

            const newCustomer = {
                user_id: user.id,
                name: customerData.name,
                mobile: customerData.phone,
                address: customerData.address,
                total_due: 0,
            };

            const { data, error } = await supabase
                .from('customers')
                .insert(newCustomer)
                .select()
                .single();

            if (error) throw error;

            const formattedCustomer: Customer = {
                id: data.id,
                name: data.name,
                phone: data.mobile,
                address: data.address,
                totalDue: data.total_due,
                createdAt: data.created_at
            };

            set((state) => ({
                customers: [...state.customers, formattedCustomer],
                loading: false
            }));
        } catch (error: any) {
            console.error('Error adding customer:', error);
            set({ error: error.message, loading: false });
        }
    },

    updateCustomer: async (id, updates) => {
        set({ loading: true, error: null });
        try {
            const dbUpdates: any = {};
            if (updates.name) dbUpdates.name = updates.name;
            if (updates.phone) dbUpdates.mobile = updates.phone;
            if (updates.address) dbUpdates.address = updates.address;
            if (typeof updates.totalDue === 'number') dbUpdates.total_due = updates.totalDue;


            const { error } = await supabase
                .from('customers')
                .update(dbUpdates)
                .eq('id', id);

            if (error) throw error;

            set((state) => ({
                customers: state.customers.map((c) =>
                    c.id === id ? { ...c, ...updates } : c
                ),
                loading: false
            }));
        } catch (error: any) {
            console.error('Error updating customer:', error);
            set({ error: error.message, loading: false });
        }
    },

    deleteCustomer: async (id) => {
        set({ loading: true, error: null });
        try {
            const { error } = await supabase
                .from('customers')
                .delete()
                .eq('id', id);

            if (error) throw error;

            set((state) => ({
                customers: state.customers.filter((c) => c.id !== id),
                transactions: state.transactions.filter((t) => t.customerId !== id),
                loading: false
            }));
        } catch (error: any) {
            console.error('Error deleting customer:', error);
            set({ error: error.message, loading: false });
        }
    },

    addTransaction: async (transactionData) => {
        set({ loading: true, error: null });
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('User not authenticated');

            const newTransaction = {
                user_id: user.id,
                customer_id: transactionData.customerId,
                amount: transactionData.amount,
                type: transactionData.type,
                status: transactionData.status || 'PENDING',
                description: transactionData.description,
                date: transactionData.date,
                items: transactionData.items,
                payment_method: transactionData.paymentMethod
            };

            const { data, error } = await supabase
                .from('transactions')
                .insert(newTransaction)
                .select()
                .single();

            if (error) throw error;

            const formattedTransaction: Transaction = {
                id: data.id,
                customerId: data.customer_id,
                type: data.type,
                amount: data.amount,
                date: data.date,
                description: data.description,
                status: data.status,
                items: data.items,
                paymentMethod: data.payment_method
            };

            set((state) => ({
                transactions: [...state.transactions, formattedTransaction]
            }));

            await get().recalculateCustomerDue(transactionData.customerId);
            set({ loading: false });

        } catch (error: any) {
            console.error('Error adding transaction:', error);
            set({ error: error.message, loading: false });
        }
    },

    deleteTransaction: async (id) => {
        // Logic to delete and update due
        // For simplicity, just delete and recalculate
        set({ loading: true, error: null });
        try {
            // Find transaction to know customerId
            const transaction = get().transactions.find(t => t.id === id);
            if (!transaction) return;

            const { error } = await supabase.from('transactions').delete().eq('id', id);
            if (error) throw error;

            set(state => ({
                transactions: state.transactions.filter(t => t.id !== id)
            }));

            await get().recalculateCustomerDue(transaction.customerId);
            set({ loading: false });
        } catch (error: any) {
            console.error('Error deleting transaction:', error);
            set({ error: error.message, loading: false });
        }
    },

    getCustomer: (id) => get().customers.find((c) => c.id === id),

    getCustomerTransactions: (customerId) =>
        get().transactions
            .filter((t) => t.customerId === customerId)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),

    recalculateCustomerDue: async (customerId) => {
        // We can do this calculation on client or server.
        // Client side is faster for UI, but server side is truth.
        // For now, let's fetch all transactions for customer from server and calculate.

        // Actually, we already have transactions in state.
        // But if we want to sync with server truth:
        // Let's use local state for immediate feedback but maybe verify?
        // Simpler: Calculate from local state which is updated, then update customer in Supabase.

        const transactions = get().transactions.filter(t => t.customerId === customerId);
        let totalDue = 0;
        transactions.forEach((t) => {
            if (t.type === 'BILL') totalDue += t.amount;
            else if (t.type === 'PAYMENT') totalDue -= t.amount;
        });

        // Update Supabase
        await get().updateCustomer(customerId, { totalDue });
    }
}));
