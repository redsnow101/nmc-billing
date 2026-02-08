import * as React from "react"
import { X } from "lucide-react"
import { cn } from "../../lib/utils"
import { Button } from "./Button"

interface ModalProps {
    isOpen: boolean
    onClose: () => void
    title: string
    children: React.ReactNode
    maxWidth?: string
}

export function Modal({ isOpen, onClose, title, children, maxWidth = "max-w-md" }: ModalProps) {
    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
            <div
                className={cn(
                    "relative w-full rounded-t-xl sm:rounded-xl bg-white shadow-lg animate-in slide-in-from-bottom sm:zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto",
                    maxWidth
                )}
            >
                <div className="flex items-center justify-between border-b border-slate-100 px-4 sm:px-6 py-4 sticky top-0 bg-white z-10">
                    <h2 className="text-base sm:text-lg font-semibold text-slate-900">{title}</h2>
                    <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 text-slate-500 hover:text-red-500">
                        <X className="h-4 w-4" />
                    </Button>
                </div>
                <div className="p-4 sm:p-6">
                    {children}
                </div>
            </div>
        </div>
    )
}
