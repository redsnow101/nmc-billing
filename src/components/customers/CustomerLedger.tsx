import { useStore } from "../../store/useStore"
import { formatCurrency } from "../../lib/utils"
import { format } from "date-fns"
import { ArrowDownLeft, ArrowUpRight, Trash2 } from "lucide-react"

interface CustomerLedgerProps {
    customerId: string
}

export function CustomerLedger({ customerId }: CustomerLedgerProps) {
    const { getCustomerTransactions, deleteTransaction } = useStore()
    const transactions = getCustomerTransactions(customerId)

    if (transactions.length === 0) {
        return <div className="p-8 text-center text-slate-500">No transactions found.</div>
    }

    const handleDelete = (id: string) => {
        if (window.confirm("Are you sure you want to delete this transaction? This will recalculate the balance.")) {
            deleteTransaction(id)
        }
    }

    return (
        <div className="flow-root">
            <ul role="list" className="-mb-8">
                {transactions.map((transaction, transactionIdx) => {
                    const isBill = transaction.type === "BILL";
                    return (
                        <li key={transaction.id}>
                            <div className="relative pb-8">
                                {transactionIdx !== transactions.length - 1 ? (
                                    <span
                                        className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-slate-200"
                                        aria-hidden="true"
                                    />
                                ) : null}
                                <div className="relative flex space-x-3">
                                    <div>
                                        <span
                                            className={`flex h-8 w-8 items-center justify-center rounded-full ring-8 ring-white ${isBill ? 'bg-red-100' : 'bg-emerald-100'
                                                }`}
                                        >
                                            {isBill ? (
                                                <ArrowDownLeft className="h-5 w-5 text-red-600" aria-hidden="true" />
                                            ) : (
                                                <ArrowUpRight className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                                        <div>
                                            <p className="text-sm font-medium text-slate-900">
                                                {isBill ? 'Bill Generated' : 'Payment Received'}
                                                <span className="font-normal text-slate-500"> - {transaction.description}</span>
                                            </p>
                                            {transaction.items && (
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {transaction.items.map(i => `${i.name} (${i.quantity})`).join(', ')}
                                                </p>
                                            )}
                                        </div>
                                        <div className="whitespace-nowrap text-right text-sm text-slate-500">
                                            <div className="flex items-center justify-end gap-2">
                                                <time dateTime={transaction.date}>{format(new Date(transaction.date), 'MMM d, yyyy')}</time>
                                                <button onClick={() => handleDelete(transaction.id)} className="text-slate-300 hover:text-red-500 p-1">
                                                    <Trash2 className="h-3 w-3" />
                                                </button>
                                            </div>
                                            <p className={`font-semibold ${isBill ? 'text-red-600' : 'text-emerald-600'}`}>
                                                {isBill ? '+' : '-'} {formatCurrency(transaction.amount)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}
