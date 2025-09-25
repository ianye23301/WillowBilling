"use client"
import { Card, CardContent, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { MetricCard } from "@/components/cards/metric-card"
import { PaymentsTable } from "./payments-table"
export default function AccountsReceivable() { 
    return ( 
        <div className = "w-full p-6 flex flex-col space-y-6">

            {/* <div className = "grid grid-cols-2 space-x-4">

            <MetricCard 
            title = {"Amount Coming Due by"}
            value = {13} 
            description = {"The total amount coming due as of today"}
            className = "min-w-[250px]"
            />

            <MetricCard
                title = {"Amount Overdue"}
                value = {8000}
                description = {"as of today"}
                className = "min-w-[250px]"
            />
            </div>     */}

            <PaymentsTable/>

        </div>
    )
}