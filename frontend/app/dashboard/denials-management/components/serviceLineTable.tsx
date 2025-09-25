import React from 'react'
import { Claim, Adjustment, remarks } from '@/constants/types'
import { Table, TableBody, TableCell, TableHeader, TableRow, TableHead, TableCaption } from '@/components/ui/table'
import { createDateFromYYYYMMDD } from '@/functions/dates'


interface serviceLineTableProps {
    claim: Claim
}

export function formatAdjustments(adjustments: Adjustment[]): string {
    return adjustments
      .map(adjustment => `${adjustment.group_code}-${adjustment.reason_code}`) // map each adjustment to "group_code - reason_code"
      .join(", "); // join the array elements with a comma and a space
  }
  
export function formatRemarks(remarks: remarks[]): string {
    return remarks
      .map(remark => `${remark.remark_code}`) // map each adjustment to "group_code - reason_code"
      .join(", "); // join the array elements with a comma and a space
  }

const ServiceLineTable = ({ claim }: serviceLineTableProps) => {
    return (
        <div>
            <Table className="mt-2">
                <TableHeader>
                    <TableRow>
                        <TableHead>Procedure Code</TableHead>
                        <TableHead>Modifiers</TableHead>
                        <TableHead>Service Date</TableHead>
                        <TableHead>Billed Amount</TableHead>
                        <TableHead>Paid Amount</TableHead>
                        <TableHead>Total Adjustment</TableHead>
                        <TableHead>Deductible</TableHead>
                        <TableHead>Copay</TableHead>
                        <TableHead>Coinsurance</TableHead>
                        <TableHead>Adjustment Codes</TableHead>
                        <TableHead>Remark Codes</TableHead>

                    </TableRow>
                </TableHeader>
                <TableBody>
                    {claim.services.map((service, index) => (
                        <TableRow key={index}>
                            <TableCell>{service.procedureCode}</TableCell>
                            <TableCell>{service.modifiers.join(", ")}</TableCell>
                            <TableCell>{createDateFromYYYYMMDD(claim.serviceDate.toString()).toLocaleDateString()}</TableCell>
                            <TableCell>{service.billedAmount.toFixed(2)}</TableCell>
                            <TableCell>{service.paidAmount.toFixed(2)}</TableCell>
                            <TableCell>{service.totalAdjustment.toFixed(2)}</TableCell>
                            <TableCell>{service.deductible.toFixed(2)}</TableCell>
                            <TableCell>{service.copay.toFixed(2)}</TableCell>
                            <TableCell>{service.coinsurance.toFixed(2)}</TableCell>
                            <TableCell>{formatAdjustments(service.adjustments)}</TableCell>
                            <TableCell>{formatRemarks(service.remarks)}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}

export default ServiceLineTable
