"use client"

import React, { useState } from 'react'
import { createDateFromYYYYMMDD } from '@/functions/dates'
import { Table, TableBody, TableCell, TableHeader, TableRow, TableHead, TableCaption } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DenialGroups } from './mockData/data'
import { ChevronDown, ChevronRight } from 'lucide-react'
import ClaimTable from './claimTable'
import { Claim } from '@/constants/types'

const DenialsByCategory = () => {
    const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())
    const [expandedClaims, setExpandedClaims] = useState<Set<string>>(new Set())

    const toggleRow = (id: string) => {
        setExpandedRows(prev => {
            const newSet = new Set(prev)
            if (newSet.has(id)) {
                newSet.delete(id)
            } else {
                newSet.add(id)
            }
            return newSet
        })
    }


    const renderTable = (rows: typeof DenialGroups) => (
        <Table className="">
            <TableHeader>
                <TableRow>
                    <TableHead className="w-[50px]"></TableHead>
                    <TableHead className="">Denial Reason</TableHead>
                    <TableHead>Insurance Name</TableHead>
                    <TableHead>CARC</TableHead>
                    <TableHead>CARC Description</TableHead>
                    <TableHead>RARC</TableHead>
                    <TableHead>RARC Description</TableHead>
                    <TableHead>Total Charges</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {rows.map((row) => (
                    <React.Fragment key={row.id}>
                        <TableRow className="cursor-pointer" onClick={() => toggleRow(row.id)}>
                            <TableCell>
                                {expandedRows.has(row.id) ? (
                                    <ChevronDown className="h-4 w-4" />
                                ) : (
                                    <ChevronRight className="h-4 w-4" />
                                )}
                            </TableCell>
                            <TableCell>{row.denialReason}</TableCell>
                            <TableCell>{row.insuranceName}</TableCell>
                            <TableCell>{row.carc}</TableCell>
                            <TableCell>
                                {row.carcDescription.length > 35
                                    ? row.carcDescription.slice(0, 35) + '...'
                                    : row.carcDescription}
                            </TableCell> 
                            <TableCell>{row.rarc}</TableCell>
                            <TableCell>
                                {row.rarcDescription.length > 35
                                    ? row.rarcDescription.slice(0, 35) + '...'
                                    : row.rarcDescription}
                            </TableCell>                              
                            <TableCell>{row.totalCharges}</TableCell>
                        </TableRow>
                        {expandedRows.has(row.id) && (
                            <TableRow>
                                <TableCell colSpan={10} className="bg-gray-50">
                                    <div className="p-4">
                                        <p className='py-1'><strong>CARC {row.carc}:</strong> {row.carcDescription}</p>
                                        <p className='py-1'><strong>RARC {row.rarc}:</strong> {row.rarcDescription}</p>
                                        { row.denialReasonDetails &&
                                           <p className='py-1'><strong>Denial Reason Clarified:</strong> {row.denialReasonDetails}</p>

                                        }
                                        <div className="mt-4 font-medium underline">Claims</div>
                                        <ClaimTable claims = {row.details.claims} setExpandedClaims={setExpandedClaims} expandedClaims={expandedClaims}/>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </React.Fragment>
                ))}
            </TableBody>
        </Table>
    )


    const waitingRows = DenialGroups.filter(row => 
        row.status === "waiting" 
    )
    const pendingRows = DenialGroups.filter(row => 
        row.status === "pending" 
    )
    const notWorkableRows = DenialGroups.filter(row => 
        row.status === "notWorkable" 
    )

    return (
        <Tabs defaultValue="waiting" className="w-full">
            <TabsList>
                <TabsTrigger value="waiting">Working</TabsTrigger>
                <TabsTrigger value="pending">Pending</TabsTrigger>
                <TabsTrigger value="notWorkable">Not Workable</TabsTrigger>
            </TabsList>
            <TabsContent value="waiting">
                {renderTable(waitingRows)}
            </TabsContent>
            <TabsContent value="pending">
                {renderTable(pendingRows)}
            </TabsContent>
            <TabsContent value="notWorkable">
                {renderTable(notWorkableRows)}
            </TabsContent>
        </Tabs>
    )
}

export default DenialsByCategory
