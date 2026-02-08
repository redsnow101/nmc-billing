import { useState } from "react"
import { useStore } from "../../store/useStore"
import { Button } from "../ui/Button"
import { Input } from "../ui/Input"
import { Modal } from "../ui/Modal"
import type { TransactionItem } from "../../types"
import { generateId, formatCurrency } from "../../lib/utils"
import { Plus, Trash2 } from "lucide-react"

interface BillingFormProps {
    isOpen: boolean
    onClose: () => void
    customerId: string
}

export function BillingForm({ isOpen, onClose, customerId }: BillingFormProps) {
    const { addTransaction } = useStore()
    const [date, setDate] = useState(new Date().toISOString().split('T')[0])
    const [items, setItems] = useState<TransactionItem[]>([])

    // Temporary state for new item input
    const [newItem, setNewItem] = useState({ name: "", quantity: 1, price: 0 })

    const handleAddItem = () => {
        if (!newItem.name || newItem.price <= 0) return

        setItems([
            ...items,
            {
                id: generateId(),
                name: newItem.name,
                quantity: newItem.quantity,
                price: newItem.price
            }
        ])
        setNewItem({ name: "", quantity: 1, price: 0 })
    }

    const handleRemoveItem = (id: string) => {
        setItems(items.filter(item => item.id !== id))
    }

    const calculateTotal = () => {
        return items.reduce((sum, item) => sum + (item.quantity * item.price), 0)
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (items.length === 0) return

        addTransaction({

            customerId,
            type: 'BILL',
            amount: calculateTotal(),
            date,
            items,
            description: `Bill for ${items.length} items`
        })

        setItems([])
        setNewItem({ name: "", quantity: 1, price: 0 })
        onClose()
    }

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Create New Bill"
            maxWidth="max-w-2xl"
        >
            <div className="space-y-6">
                <div className="flex gap-4">
                    <div className="w-1/3">
                        <label className="text-sm font-medium">Date</label>
                        <Input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                        />
                    </div>
                </div>

                <div className="space-y-4 rounded-lg bg-slate-50 p-4 border border-slate-200">
                    <h3 className="text-sm font-semibold text-slate-900">Add Items</h3>
                    <div className="grid grid-cols-12 gap-2 items-end">
                        <div className="col-span-5">
                            <label className="text-xs text-slate-500">Item Name</label>
                            <Input
                                placeholder="Shirt, Pant..."
                                value={newItem.name}
                                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                            />
                        </div>
                        <div className="col-span-2">
                            <label className="text-xs text-slate-500">Qty</label>
                            <Input
                                type="number"
                                min="1"
                                value={newItem.quantity}
                                onChange={(e) => setNewItem({ ...newItem, quantity: parseInt(e.target.value) || 1 })}
                            />
                        </div>
                        <div className="col-span-3">
                            <label className="text-xs text-slate-500">Price</label>
                            <Input
                                type="number"
                                min="0"
                                value={newItem.price}
                                onChange={(e) => setNewItem({ ...newItem, price: parseFloat(e.target.value) || 0 })}
                            />
                        </div>
                        <div className="col-span-2">
                            <Button type="button" onClick={handleAddItem} className="w-full">
                                <Plus className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-slate-900">Items List</h3>
                    {items.length === 0 ? (
                        <p className="text-sm text-slate-400 italic">No items added yet.</p>
                    ) : (
                        <div className="border rounded-md divide-y divide-slate-100">
                            {items.map((item) => (
                                <div key={item.id} className="flex items-center justify-between p-3 text-sm">
                                    <div className="flex-1">
                                        <p className="font-medium text-slate-900">{item.name}</p>
                                        <p className="text-slate-500">{item.quantity} x {formatCurrency(item.price)}</p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <p className="font-semibold">{formatCurrency(item.quantity * item.price)}</p>
                                        <button onClick={() => handleRemoveItem(item.id)} className="text-slate-400 hover:text-red-500">
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                    <p className="text-lg font-bold text-slate-900">
                        Total: {formatCurrency(calculateTotal())}
                    </p>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={onClose}>Cancel</Button>
                        <Button onClick={handleSubmit} disabled={items.length === 0}>Generate Bill</Button>
                    </div>
                </div>
            </div>
        </Modal>
    )
}
