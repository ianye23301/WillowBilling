import React from 'react'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { DenialMonthData } from './mockData/data'

export default function DenialsByMonth() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[200px]">Submission Month</TableHead>
          <TableHead className="text-right">Denied Claims</TableHead>
          <TableHead className="text-right">Dollar Amounts</TableHead>
          <TableHead className="text-right">Patients Affected</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {DenialMonthData.map((row) => (
          <TableRow key={row.month}>
            <TableCell className="font-medium">{row.month}</TableCell>
            <TableCell className="text-right">{row.deniedClaims}</TableCell>
            <TableCell className="text-right">{row.dollarAmount}</TableCell>
            <TableCell className="text-right">{row.patientsAffected}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}