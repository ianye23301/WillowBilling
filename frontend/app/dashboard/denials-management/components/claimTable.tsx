import React from 'react'
import { Table, TableBody, TableCell, TableHeader, TableRow, TableHead, TableCaption } from '@/components/ui/table'
import { Claim } from '@/constants/types'
import { createDateFromYYYYMMDD } from '@/functions/dates'
import { ChevronDown, ChevronRight } from 'lucide-react'
import ServiceLineTable from './serviceLineTable'

interface claimTableProps {
    claims: Claim[]
    expandedClaims: Set<string>
    setExpandedClaims: React.Dispatch<React.SetStateAction<Set<string>>> // Type definition for setTableSettings
}

const ClaimTable = ({expandedClaims, setExpandedClaims, claims}: claimTableProps) => {

    const toggleClaim = (claimId: string) => {
        setExpandedClaims((prev: Set<string>) => {
            const newSet = new Set(prev)
            if (newSet.has(claimId)) {
                newSet.delete(claimId)
            } else {
                newSet.add(claimId)
            }
            return newSet
        })
    }
  return (
    <div>
        <Table className="mt-2">
            <TableHeader>
                <TableRow>
                    <TableHead className="w-[50px]"></TableHead>
                    <TableHead>Claim ID</TableHead>
                    <TableHead>Payer Name</TableHead>
                    <TableHead>Transaction Date</TableHead>
                    <TableHead>Billed Amount</TableHead>
                    <TableHead>Paid Amount</TableHead>
                    <TableHead>Total Adjustment</TableHead>
                    <TableHead>Patient Responsibility</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {claims.map((claim: Claim) => (
                    <React.Fragment key={claim.claim_id}>
                        <TableRow className="cursor-pointer" onClick={() => toggleClaim(claim.claim_id)}>
                            <TableCell>
                                {expandedClaims.has(claim.claim_id) ? (
                                    <ChevronDown className="h-4 w-4" />
                                ) : (
                                    <ChevronRight className="h-4 w-4" />
                                )}
                            </TableCell>
                            <TableCell>{claim.claim_id}</TableCell>
                            <TableCell>{claim.payer_name}</TableCell>
                            <TableCell>{createDateFromYYYYMMDD(claim.transaction_date.toString()).toLocaleDateString()}</TableCell>
                            <TableCell>{claim.billedAmount.toFixed(2)}</TableCell>
                            <TableCell>{claim.paidAmount.toFixed(2)}</TableCell>
                            <TableCell>{claim.totalAdjustment.toFixed(2)}</TableCell>
                            <TableCell>{claim.patientResponsibility.toFixed(2)}</TableCell>
                        </TableRow>
                        {expandedClaims.has(claim.claim_id) && (
                            <TableRow>
                                <TableCell colSpan={8} className="bg-muted">
                                    <ServiceLineTable claim={claim}/>
                                </TableCell>
                            </TableRow>
                        )}
                    </React.Fragment>
                ))}
            </TableBody>
        </Table>
    </div>
  )
}

export default ClaimTable
