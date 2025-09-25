
"use client"
 
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  SortingState,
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

import type { ClaimLog } from "@/constants/types"
import { useState, useEffect } from "react"
import { ChevronDown, ChevronUp } from "lucide-react"
interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[]
    data: TData[]
}

export function LogTable<TData, TValue>({ columns, data }: DataTableProps<TData, TValue>){

    const [sorting, setSorting] = useState<SortingState> ( [  {
      id: "timestamp", desc: true
    }
    ])

    const table = useReactTable({
      data,
      columns,
      getCoreRowModel: getCoreRowModel(),
      onSortingChange: setSorting,
      getSortedRowModel: getSortedRowModel(),
      state: {
        sorting,
      },
    })

    useEffect(() => {
      table.setSorting([{ id: "timestamp", desc: true }])
    }, [])


    return ( 
      <div className="rounded-xl border shadow-md max-h-[400px] overflow-y-auto">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => { 
                  return (
                    <TableHead key={header.id} className="cursor-pointer" onClick={header.column.getToggleSortingHandler()}> 
                      {header.isPlaceholder ? null : (
                        <div className="flex items-center">
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {{
                            asc: <ChevronUp className="ml-2 h-4 w-4" />,
                            desc: <ChevronDown className="ml-2 h-4 w-4" />,
                          }[header.column.getIsSorted() as string] ?? null}
                        </div>
                      )}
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
                  {(row.original as any).remit_volume === 0 ? (
                    <>
                      <TableCell>{(row.original as any).payer_name}</TableCell>
                      <TableCell colSpan={columns.length - 1} className="text-center italic">
                        No Claims submitted in this period. 
                      </TableCell>
                    </>
                  ) : (
                    row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))
                  )}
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
