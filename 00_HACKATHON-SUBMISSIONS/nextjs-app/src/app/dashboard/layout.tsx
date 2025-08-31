import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Hamburger, Menu } from "lucide-react"
import React from "react"

export default function DashboardLayout({ children }: {
    children: React.ReactNode
}) {
    return (
        <div className="p-4">
            <Sheet>
                <SheetTrigger>
                    <Menu/>                    
                </SheetTrigger>
                <SheetContent side="left">
                    <SheetHeader>
                        <SheetTitle>Reaver</SheetTitle>
                        <SheetDescription>

                        </SheetDescription>
                    </SheetHeader>
                </SheetContent>
            </Sheet>
            {children}
        </div>
    )
}