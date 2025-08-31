import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { UserButton } from "@clerk/nextjs"
import { Home, Menu, Sparkle } from "lucide-react"
import Link from "next/link"
import React from "react"

export default function DashboardLayout({ children }: {
    children: React.ReactNode
}) {
    return (
        <div className="p-4">
            <Sheet>
                <SheetTrigger>
                    <Menu />
                </SheetTrigger>
                <SheetContent side="left">
                    <SheetHeader>
                        <SheetTitle>Reaver</SheetTitle>

                    </SheetHeader>
                    <Link href={"/dashboard"} className="flex flex-row w-full gap-x-2 justify-center items-center">
                        <Home />
                        <h1 className="text-center">Dashboard</h1>
                    </Link>
                    <Link href={"/dashboard/prompt"} className="flex flex-row w-full gap-x-2 justify-center items-center">
                        <Sparkle />
                        <h1 className="text-center">Generate</h1>
                    </Link>
                    <SheetFooter className="mb-12 mx-6 flex flex-row items-center justify-center">
                        <UserButton />
                        Your Account
                    </SheetFooter>
                </SheetContent>
            </Sheet>
            {children}
        </div>
    )
}