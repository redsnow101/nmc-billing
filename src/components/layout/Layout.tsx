import { useEffect } from "react"
import { Sidebar } from "./Sidebar"
import { Outlet } from "react-router-dom"
import { useStore } from "../../store/useStore"

export function Layout() {
    const fetchData = useStore((state) => state.fetchData)

    useEffect(() => {
        fetchData()
    }, [fetchData])

    return (
        <div className="flex h-screen bg-slate-50">
            <Sidebar />
            <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 pt-20 lg:pt-8">
                <div className="mx-auto max-w-6xl">
                    <Outlet />
                </div>
            </main>
        </div>
    )
}

