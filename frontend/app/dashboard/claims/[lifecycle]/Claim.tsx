import { Claim } from '@/constants/types'
import React from 'react'
import { Table, TableHead, TableRow, TableHeader, TableBody, TableCell, TableFooter } from '@/components/ui/table'
import { createDateFromYYYYMMDD } from '@/functions/dates'


interface RemitProps {
    claims: Claim[]
}

const RemitTable = ({ claims }: RemitProps) => {
    // Initialize totals
    const totals = {
        billedAmount: 0,
        deductible: 0,
        copay: 0,
        coinsurance: 0,
        paidAmount: 0
    };

    // Calculate totals
    claims.forEach(claim => {
        claim.services.forEach(service => {
            totals.billedAmount += service.billedAmount;
            totals.deductible += service.deductible;
            totals.copay += service.copay;
            totals.coinsurance += service.coinsurance;
            totals.paidAmount += service.paidAmount;
        });
    });

    return (
        <div>
            <Table className='p-4'>
                <TableHeader>
                    <TableRow>
                        <TableHead className='px-4'>Code</TableHead>
                        <TableHead>Modifiers</TableHead>
                        <TableHead>Service Date</TableHead>
                        <TableHead>Charged</TableHead>
                        <TableHead>Deductible</TableHead>
                        <TableHead>Copayment</TableHead>
                        <TableHead>Coinsurance</TableHead>
                        <TableHead>Paid</TableHead>
                        <TableHead>Adjustments</TableHead>
                        <TableHead>Remarks</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody className=''>
                    {Object.entries(claims).map(([key, claim], i) => (
                        claim.services
                            .sort((a, b) => a.procedureCode.localeCompare(b.procedureCode)) // Sort services by procedureCode
                            .map((service, k) => (
                                <TableRow key={`${i}-${k}`} className='p-4'>
                                    <TableCell className='p-3 px-4'>{service.procedureCode}</TableCell> {/* Sorted by procedure code */}
                                    <TableCell>{service.modifiers.join(", ")}</TableCell>
                                    <TableCell>{createDateFromYYYYMMDD(claim.serviceDate.toString()).toLocaleDateString()}</TableCell>
                                    <TableCell>${service.billedAmount.toFixed(2)}</TableCell>
                                    <TableCell>${service.deductible.toFixed(2)}</TableCell>
                                    <TableCell>${service.copay.toFixed(2)}</TableCell>
                                    <TableCell>${service.coinsurance.toFixed(2)}</TableCell>
                                    <TableCell>${service.paidAmount.toFixed(2)}</TableCell>
                                    <TableCell>{service.adjustments.map(adj => `${adj.group_code}-${adj.reason_code}`).join(', ')}</TableCell>
                                    <TableCell>{service.remarks.map(rmk => rmk.remark_code).join(", ")}</TableCell>
                                </TableRow>
                            ))
                    ))}
                </TableBody>
                <TableFooter>
                    <TableRow>
                        <TableCell className='px-4 font-bold'>Totals</TableCell>
                        <TableCell></TableCell>
                        <TableCell></TableCell>
                        <TableCell className='font-bold'>${totals.billedAmount.toFixed(2)}</TableCell>
                        <TableCell className='font-bold'>${totals.deductible.toFixed(2)}</TableCell>
                        <TableCell className='font-bold'>${totals.copay.toFixed(2)}</TableCell>
                        <TableCell className='font-bold'>${totals.coinsurance.toFixed(2)}</TableCell>
                        <TableCell className='font-bold'>${totals.paidAmount.toFixed(2)}</TableCell>
                        <TableCell></TableCell>
                        <TableCell></TableCell>
                    </TableRow>
                </TableFooter>
            </Table>
        </div>
    )
}

export default RemitTable
