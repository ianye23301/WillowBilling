
"use client"
 
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table"
 
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

// This sort of claim should be generalizable into a type from what is scraped from Trizetto. For now, this will be manually inputted, I assume.
export type Claim = { 
  id: string; 
  stage: string;
  patientName: string;
  payer: string;
  dateOfService: Date;
  charge: number;
  provider: string;
}
import { useUser } from "@/app/providers";


interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[]
    data: TData[]
}


export function ClaimsTable<TData, TValue>({ columns, data }: DataTableProps<TData, TValue>){
    const table = useReactTable({data, columns, getCoreRowModel: getCoreRowModel()})
    const { user, loading: userLoading } = useUser();

    return ( 
      <div className = "rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key = {headerGroup.id}>
                {headerGroup.headers.map((header) => { 
                  return (
                    <TableHead key = {header.id}> 
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                No claims have been fetched yet.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
        </Table>
      </div>
    )

}
