import { useState } from "react"
import { useStore } from "../../store/useStore"
import type { Customer } from "../../types"
import { formatCurrency } from "../../lib/utils"
import { Button } from "../ui/Button"
import { Input } from "../ui/Input"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/Card"
import { CustomerForm } from "./CustomerForm"
import { Plus, Search, Edit, Trash2, ArrowRight } from "lucide-react"
import { useNavigate } from "react-router-dom"

export function CustomerList() {
    const navigate = useNavigate()
    const { customers, deleteCustomer } = useStore()
    const [searchQuery, setSearchQuery] = useState("")
    const [isFormOpen, setIsFormOpen] = useState(false)
    const [customerToEdit, setCustomerToEdit] = useState<Customer | undefined>()

    const filteredCustomers = customers.filter(
        (customer) =>
            customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            customer.phone.includes(searchQuery)
    )

    const handleEdit = (customer: Customer) => {
        setCustomerToEdit(customer)
        setIsFormOpen(true)
    }

    const handleDelete = (id: string) => {
        if (window.confirm("Are you sure? This will delete all transaction history for this customer.")) {
            deleteCustomer(id)
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Customers</h1>
                <Button onClick={() => { setCustomerToEdit(undefined); setIsFormOpen(true); }}>
                    <Plus className="mr-2 h-4 w-4" /> Add Customer
                </Button>
            </div>

            <div className="flex items-center gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                        placeholder="Search by name or phone..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9"
                    />
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredCustomers.map((customer) => (
                    <Card key={customer.id} className="relative overflow-hidden transition-all hover:shadow-md">
                        <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                                <CardTitle className="text-lg font-medium">{customer.name}</CardTitle>
                                <div className="flex items-center gap-1">
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-indigo-600" onClick={() => handleEdit(customer)}>
                                        <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-500" onClick={() => handleDelete(customer.id)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                            <p className="text-sm text-slate-500">{customer.phone}</p>
                        </CardHeader>
                        <CardContent>
                            <div className="mb-4">
                                <p className="text-sm font-medium text-slate-500">Total Due</p>
                                <p className={`text-2xl font-bold ${customer.totalDue > 0 ? "text-red-600" : "text-emerald-600"}`}>
                                    {formatCurrency(customer.totalDue)}
                                </p>
                            </div>
                            <Button
                                variant="secondary"
                                className="w-full justify-between group"
                                onClick={() => navigate(`/customers/${customer.id}`)}
                            >
                                View Ledger
                                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </Button>
                        </CardContent>
                    </Card>
                ))}

                {filteredCustomers.length === 0 && (
                    <div className="col-span-full py-12 text-center">
                        <p className="text-lg text-slate-500">No customers found.</p>
                        {customers.length === 0 && (
                            <p className="text-sm text-slate-400">Get started by adding a new customer.</p>
                        )}
                    </div>
                )}
            </div>

            <CustomerForm
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                customerToEdit={customerToEdit || null}
            />
        </div>
    )
}
