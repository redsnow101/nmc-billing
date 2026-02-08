import { useStore } from "../store/useStore"
import { formatCurrency } from "../lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card"
import { Users, CreditCard, AlertCircle, RefreshCcw } from "lucide-react"
import type { Transaction } from "../types"

export default function Dashboard() {
    const { customers, transactions } = useStore()

    const totalCustomers = customers.length

    const totalOutstanding = customers.reduce((acc, curr) => acc + curr.totalDue, 0)

    // Calculate total collected this month
    const currentMonthIdx = new Date().getMonth()
    const currentYear = new Date().getFullYear()

    const totalCollectedThisMonth = transactions
        .filter((t: Transaction) => {
            const date = new Date(t.date)
            return t.type === 'PAYMENT' && date.getMonth() === currentMonthIdx && date.getFullYear() === currentYear
        })
        .reduce((acc, curr) => acc + curr.amount, 0)

    // Calculate active customers (those with dues)
    const activeCustomers = customers.filter((c) => c.totalDue > 0).length

    return (
        <div className="space-y-6">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Dashboard</h1>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Outstanding</CardTitle>
                        <AlertCircle className="h-4 w-4 text-red-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(totalOutstanding)}</div>
                        <p className="text-xs text-slate-500">
                            Across {totalCustomers} customers
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Collected This Month</CardTitle>
                        <CreditCard className="h-4 w-4 text-emerald-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(totalCollectedThisMonth)}</div>
                        <p className="text-xs text-slate-500">
                            Cash flow
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Due Accounts</CardTitle>
                        <Users className="h-4 w-4 text-indigo-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{activeCustomers}</div>
                        <p className="text-xs text-slate-500">
                            Customers with pending due
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
                        <RefreshCcw className="h-4 w-4 text-slate-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalCustomers}</div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Recent Activity</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {transactions.length === 0 ? (
                            <p className="text-sm text-slate-500">No recent transactions.</p>
                        ) : (
                            <div className="space-y-4">
                                {transactions
                                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                                    .slice(0, 5)
                                    .map((t) => {
                                        const customer = customers.find((c) => c.id === t.customerId)
                                        return (
                                            <div key={t.id} className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                                                <div className="space-y-1">
                                                    <p className="text-sm font-medium leading-none">{customer?.name || "Unknown"}</p>
                                                    <p className="text-xs text-slate-500">{t.description || t.type}</p>
                                                </div>
                                                <div className={`font-medium ${t.type === 'BILL' ? 'text-red-500' : 'text-emerald-500'}`}>
                                                    {t.type === 'BILL' ? '+' : '-'} {formatCurrency(t.amount)}
                                                </div>
                                            </div>
                                        )
                                    })
                                }
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
