"use client"

import { useRouter } from "next/navigation" // Import the useRouter hook
import { useState } from "react"
import { ChevronDown, ChevronUp, ChevronRight } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ClaimLifecycle } from "@/constants/types"
import { calculatePayerAdjustmentSummary } from "../fetchers/statistics"
import { denialCodesMap, outpatientRemarkMappings } from "@/constants/mappings" // Import the mappings

export function toTitleCase(str: string) {
    return str
        .toLowerCase()
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

interface PayerAdjustmentSummaryProps {
    lifecycles: ClaimLifecycle[]
}

export default function PayerAdjustmentSummaryCard({ lifecycles }: PayerAdjustmentSummaryProps) {
    const router = useRouter()
    const [openPayers, setOpenPayers] = useState<string[]>([])

    const payerSummary = calculatePayerAdjustmentSummary(lifecycles)

    const togglePayer = (payerName: string) => {
        setOpenPayers((prev) =>
            prev.includes(payerName)
                ? prev.filter((payer) => payer !== payerName)
                : [...prev, payerName]
        )
    }

    const handleChevronClick = (payerName: string, adjustmentCode: string, remarkCode: string) => {
        const carcCode = adjustmentCode.split('-')[1]; // Get the part after "-"
        
        // Start building the query URL
        let query = `/dashboard/claims?sortBy=serviceDate&dir=DESC&from=20140601&to=20241029&page=1&denied=true`;
        
        // Conditionally add query parameters if they are non-empty
        if (payerName) {
            query += `&payers=${payerName}`;
        }
        if (carcCode) {
            query += `&carc=${carcCode}`;
        }
        console.log(remarkCode)
        if (remarkCode != "") {
            query += `&rarc=${remarkCode}`;
        }
        
        router.push(query);
    }

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle>Payer Adjustment Summary</CardTitle>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[400]">
                    {Object.entries(payerSummary).map(([payerName, adjustments]) => (
                        <Collapsible
                            key={payerName}
                            open={openPayers.includes(payerName)}
                            onOpenChange={() => togglePayer(payerName)}
                            className="mb-4"
                        >
                            <CollapsibleTrigger asChild>
                                <Button
                                    variant="outline"
                                    className="w-full flex justify-between items-center"
                                >
                                    <span>{toTitleCase(payerName)}</span>
                                    {openPayers.includes(payerName) ? (
                                        <ChevronUp className="h-4 w-4" />
                                    ) : (
                                        <ChevronDown className="h-4 w-4" />
                                    )}
                                </Button>
                            </CollapsibleTrigger>
                            <CollapsibleContent className="mr-3 my-4">
                                <Table className="pr-3">
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Adjustment Code</TableHead>
                                            <TableHead>Description</TableHead>
                                            <TableHead>Remark Code</TableHead>
                                            <TableHead>Remark Description</TableHead>
                                            <TableHead className="">Count</TableHead>
                                            <TableHead className="">Recovered</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {adjustments
                                            .sort((a, b) => b.count - a.count) // Sort adjustments by count in descending order
                                            .map((adjustment, index) => {
                                                const adjustmentDescription = denialCodesMap[
                                                    adjustment.adjustmentCode.split('-')[1] as keyof typeof denialCodesMap
                                                ] || "No description available";
                                                
                                                const remarkDescription = outpatientRemarkMappings[adjustment.remarkCode] || "No description available";

                                                return (
                                                    <TableRow key={index}>
                                                        <TableCell>{adjustment.adjustmentCode}</TableCell>
                                                        <TableCell>{adjustmentDescription}</TableCell>
                                                        <TableCell>{adjustment.remarkCode}</TableCell>
                                                        <TableCell>{remarkDescription}</TableCell>
                                                        <TableCell className="">{adjustment.count}</TableCell>
                                                        <TableCell className="">{adjustment.recovered}</TableCell>
                                                        <TableCell className="">
                                                            <ChevronRight
                                                                className="h-4 w-4 cursor-pointer hover:text-blue-500"
                                                                onClick={() => handleChevronClick(payerName, adjustment.adjustmentCode, adjustment.remarkCode)}
                                                            />
                                                        </TableCell>
                                                    </TableRow>
                                                )
                                            })}
                                    </TableBody>
                                </Table>
                            </CollapsibleContent>
                        </Collapsible>
                    ))}
                </ScrollArea>
            </CardContent>
        </Card>
    )
}
