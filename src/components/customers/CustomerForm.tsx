import { useState, useEffect } from "react"
import { useStore } from "../../store/useStore"
import { Button } from "../ui/Button"
import { Input } from "../ui/Input"
import { Modal } from "../ui/Modal"
import type { Customer } from "../../types"


interface CustomerFormProps {
    isOpen: boolean
    onClose: () => void
    customerToEdit?: Customer | null
}

export function CustomerForm({ isOpen, onClose, customerToEdit }: CustomerFormProps) {
    const { addCustomer, updateCustomer } = useStore()
    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        address: "",
    })

    useEffect(() => {
        if (customerToEdit) {
            setFormData({
                name: customerToEdit.name,
                phone: customerToEdit.phone,
                address: customerToEdit.address || "",
            })
        } else {
            setFormData({ name: "", phone: "", address: "" })
        }
    }, [customerToEdit, isOpen])

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()

        if (customerToEdit) {
            updateCustomer(customerToEdit.id, formData)
        } else {
            addCustomer({
                ...formData,
            })
        }
        onClose()
    }

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={customerToEdit ? "Edit Customer" : "Add New Customer"}
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                    <label htmlFor="name" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        Name
                    </label>
                    <Input
                        id="name"
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                    />
                </div>
                <div className="space-y-2">
                    <label htmlFor="phone" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        Phone Number
                    </label>
                    <Input
                        id="phone"
                        placeholder="9876543210"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        required
                    />
                </div>
                <div className="space-y-2">
                    <label htmlFor="address" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        Address (Optional)
                    </label>
                    <Input
                        id="address"
                        placeholder="123 Main St, City"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    />
                </div>
                <div className="flex justify-end pt-4">
                    <Button type="submit">
                        {customerToEdit ? "Save Changes" : "Add Customer"}
                    </Button>
                </div>
            </form>
        </Modal>
    )
}
