"use client"

import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { denialCodesMap } from "@/constants/mappings"
import { ClaimLifecycle, DateRange } from "@/constants/types"
import { calculateAdjustmentSummary } from "../fetchers/statistics"
import { useState, useEffect } from "react"
import { colorsArray as colors } from "@/utils/chartUtils"
import { Info } from "lucide-react"

// Define the type for the selectedAdjustment state
interface SelectedAdjustment {
  name: string
  value: number
  color: string
  code: string
  count: number
  remarkMap: { [remarkCode: string]: RemarkDetails }
}

interface RemarkDetails {
  description: string
  count: number
}

export default function TopCategoriesDenialCodesGraph({ lifecycles }: { lifecycles: ClaimLifecycle[] }) {
  const adjustments = calculateAdjustmentSummary(lifecycles as unknown as ClaimLifecycle[])
  
  const data = Object.entries(adjustments).map(([key, value], index) => ({
    name: denialCodesMap[key.split("-")[1] as keyof typeof denialCodesMap] || key,
    value: value.totalDeniedAmount,
    color: colors[index % colors.length],
    code: key,
    count: value.count,
    remarkMap: value.remarkMap,
  })).sort((a, b) => b.value - a.value)

  const total = data.reduce((sum, item) => sum + item.value, 0)

  const chartConfig = Object.fromEntries(
    data.map((item) => [item.code, { label: item.name, color: item.color }])
  )

  const [selectedAdjustment, setSelectedAdjustment] = useState<SelectedAdjustment | null>(null)

  return (
    <Card className="w-full py-2">
      <div className="grid grid-cols-3 grid-rows-4 h-[500px]">
        <div className="flex flex-col col-span-1 row-span-1">
          <CardHeader className="pb-4">
            <CardTitle>Top Categories of Denial Codes</CardTitle>
            <CardDescription>
              Total Unrecovered Amount: ${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </CardDescription>
          </CardHeader>
        </div>
        
        <div className="col-span-2 row-span-4">
          <ScrollArea className="h-[500px] w-full pr-4">
            <Table className="">
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Count</TableHead>
                  <TableHead className="text-right">Total Denied Amount</TableHead>
                  <TableHead className="text-right">RARC breakdown</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((item) => (
                  <TableRow key={item.code}>
                    <TableCell className="font-medium">
                      <div className="flex flex-row items-center">
                        <span className="inline-block w-3 h-3 rounded-full mr-2" style={{ backgroundColor: item.color }}/>
                        <span className="whitespace-nowrap">{item.code}</span>
                      </div>
                    </TableCell>
                    <TableCell>{item.name}</TableCell>
                    <TableCell className="text-right">{item.count}</TableCell>
                    <TableCell className="text-right">${item.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                    <TableCell className="text-right">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <Info className="h-4 w-4" />
                            <span className="sr-only">Show remark codes</span>
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-full" align="end" alignOffset={-15} side="top">
                          <h3 className="font-semibold mb-2">Remark Code Breakdown for {item.code}</h3>
                          <ScrollArea className="h-[200px]">
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Code</TableHead>
                                  <TableHead>Description</TableHead>
                                  <TableHead className="text-right">Count</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {Object.entries(item.remarkMap).map(([remarkCode, details]) => (
                                  <TableRow key={remarkCode}>
                                    <TableCell className="font-medium">{remarkCode}</TableCell>
                                    <TableCell>{details.description}</TableCell>
                                    <TableCell className="text-right">{details.count}</TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </ScrollArea>
                        </PopoverContent>
                      </Popover>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </div>

        <div className="col-span-1 row-span-3">
          <ChartContainer config={chartConfig} className="flex h-full w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius="60%"
                  outerRadius="80%"
                  paddingAngle={2}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </div>
    </Card>
  )
}