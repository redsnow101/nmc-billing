import { useParams, useNavigate } from "react-router-dom"
import { useStore } from "../store/useStore"
import { CustomerLedger } from "../components/customers/CustomerLedger"
import { Button } from "../components/ui/Button"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card"
import { formatCurrency } from "../lib/utils"
import { ArrowLeft, Wallet, Receipt, Download } from "lucide-react"
import { useState } from "react"
import { BillingForm } from "../components/billing/BillingForm"
import { PaymentForm } from "../components/billing/PaymentForm"
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { format } from "date-fns"

export default function CustomerDetails() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { getCustomer, getCustomerTransactions } = useStore()
    const [isBillingOpen, setIsBillingOpen] = useState(false)
    const [isPaymentOpen, setIsPaymentOpen] = useState(false)

    const customer = id ? getCustomer(id) : undefined
    const transactions = id ? getCustomerTransactions(id) : []

    if (!customer) {
        return <div className="p-8">Customer not found</div>
    }

    const exportPDF = () => {
        const doc = new jsPDF()

        // Header
        doc.setFontSize(20)
        doc.text(`Ledger Statement: ${customer.name}`, 14, 22)
        doc.setFontSize(10)
        doc.text(`Generated on: ${format(new Date(), 'PPpp')}`, 14, 30)
        doc.text(`Phone: ${customer.phone}`, 14, 35)
        doc.text(`Address: ${customer.address || 'N/A'}`, 14, 40)
        doc.text(`Current Due: ${formatCurrency(customer.totalDue)}`, 14, 45)

        // Table
        const tableData = transactions.map(t => [
            t.date,
            t.type,
            t.description || '-',
            t.type === 'BILL' ? formatCurrency(t.amount) : '-',
            t.type === 'PAYMENT' ? formatCurrency(t.amount) : '-'
        ])

        autoTable(doc, {
            startY: 50,
            head: [['Date', 'Type', 'Description', 'Bill Amount', 'Payment']],
            body: tableData,
        })

        doc.save(`${customer.name.replace(/\s+/g, '_')}_ledger.pdf`)
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <Button variant="ghost" onClick={() => navigate(-1)} className="self-start">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <h1 className="text-xl sm:text-2xl font-bold flex-1">{customer.name}</h1>
                <Button variant="outline" onClick={exportPDF} className="self-start sm:self-auto">
                    <Download className="mr-2 h-4 w-4" />
                    <span className="hidden sm:inline">Export PDF</span>
                    <span className="sm:hidden">PDF</span>
                </Button>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                <Card className="bg-slate-900 text-white md:col-span-1 border-0 shadow-lg bg-gradient-to-br from-slate-900 to-slate-800">
                    <CardHeader>
                        <CardTitle className="text-slate-200">Total Outstanding</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold">{formatCurrency(customer.totalDue)}</div>
                        <p className="text-sm text-slate-400 mt-2">
                            {customer.totalDue > 0 ? "Pending Payment" : "All Clear"}
                        </p>
                        <div className="mt-6 sm:mt-8 flex flex-col sm:grid sm:grid-cols-2 gap-3">
                            <Button onClick={() => setIsBillingOpen(true)} className="bg-white text-slate-900 hover:bg-slate-100">
                                <Receipt className="mr-2 h-4 w-4" /> New Bill
                            </Button>
                            <Button onClick={() => setIsPaymentOpen(true)} className="bg-emerald-500 hover:bg-emerald-600 text-white border-0">
                                <Wallet className="mr-2 h-4 w-4" /> Pay
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle>Transaction History</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <CustomerLedger customerId={customer.id} />
                    </CardContent>
                </Card>
            </div>

            <BillingForm
                isOpen={isBillingOpen}
                onClose={() => setIsBillingOpen(false)}
                customerId={customer.id}
            />

            <PaymentForm
                isOpen={isPaymentOpen}
                onClose={() => setIsPaymentOpen(false)}
                customerId={customer.id}
            />
        </div>
    )
}
