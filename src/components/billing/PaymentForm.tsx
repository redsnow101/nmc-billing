import { useState } from "react"
import { useStore } from "../../store/useStore"
import { Button } from "../ui/Button"
import { Input } from "../ui/Input"
import { Modal } from "../ui/Modal"
import type { PaymentMethod } from "../../types"


interface PaymentFormProps {
    isOpen: boolean
    onClose: () => void
    customerId: string
}

export function PaymentForm({ isOpen, onClose, customerId }: PaymentFormProps) {
    const { addTransaction } = useStore()
    const [amount, setAmount] = useState("")
    const [date, setDate] = useState(new Date().toISOString().split('T')[0])
    const [method, setMethod] = useState<PaymentMethod>("CASH")
    const [note, setNote] = useState("")

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        const paymentAmount = parseFloat(amount)
        if (!paymentAmount || paymentAmount <= 0) return

        addTransaction({

            customerId,
            type: 'PAYMENT',
            amount: paymentAmount,
            date,
            paymentMethod: method,
            description: note || `Payment via ${method}`,
            status: 'PAID'
        })

        setAmount("")
        setNote("")
        onClose()
    }

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Record Payment"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium">Amount</label>
                    <Input
                        type="number"
                        min="0"
                        placeholder="0.00"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        required
                        autoFocus
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Date</label>
                        <Input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Payment Method</label>
                        <select
                            className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2"
                            value={method}
                            onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                        >
                            <option value="CASH">Cash</option>
                            <option value="ONLINE">Online/Bank</option>
                            <option value="UPI">UPI</option>
                            <option value="OTHER">Other</option>
                        </select>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium">Note (Optional)</label>
                    <Input
                        placeholder="Transaction ID, remarks..."
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                    />
                </div>

                <div className="flex justify-end pt-4 gap-2">
                    <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="default" className="bg-emerald-600 hover:bg-emerald-700">
                        Record Payment
                    </Button>
                </div>
            </form>
        </Modal>
    )
}
