"use client"

import { useState, useMemo } from "react"
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ChevronsUpDown } from 'lucide-react';
import { ArrowDownNarrowWide, ArrowUpNarrowWide, ArrowUpDown } from "lucide-react"

const chartConfig = {
  rate: {
    label: "Rate",
    color: "hsl(var(--chart-1))",
  },
  label: {
    color: "hsl(var(--background))",
  },
} satisfies ChartConfig
import { colorsArray } from "@/utils/chartUtils"

export function GrossCollectionRate({ data }: { data: Array<{ payer_name: string, gross_collection_rate: number }> }) {
  const [searchTerm, setSearchTerm] = useState("")
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  const filteredChartData = useMemo(() => {
    let sortedData = data
      .filter(item => item.payer_name.toLowerCase().includes(searchTerm.toLowerCase()))
      .filter(item => item.gross_collection_rate > 0)
    
    if (sortOrder === 'asc') {
      sortedData = sortedData.sort((a, b) => a.gross_collection_rate - b.gross_collection_rate)
    } else if (sortOrder === 'desc') {
      sortedData = sortedData.sort((a, b) => b.gross_collection_rate - a.gross_collection_rate)
    }
    
    return sortedData
      .slice(0, 6)
      .map((item, index) => ({
        payer: item.payer_name.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()),
        rate: Number(item.gross_collection_rate.toFixed(2)),
        fill: colorsArray[index % colorsArray.length],
      }))
  }, [data, searchTerm, sortOrder])

  const toggleSort = () => {
    setSortOrder(current => {
      if (current === 'asc') return 'desc'
      if (current === 'desc') return 'asc'
      return 'asc'
    })
  }

  const getSortIcon = () => {
    if (sortOrder === 'desc') return <div className = "flex items-center gap-2"><ChevronsUpDown size={16} /> <div className = "text-xs">Longest</div></div>
    if (sortOrder === 'asc') return <div className = "flex items-center gap-2"><ChevronsUpDown size={16} /> <div className = "text-xs">Shortest</div></div>
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-0">
        <div className="flex justify-between items-center">
          <CardTitle>Gross Collection Rate</CardTitle>
          <Button variant="ghost" onClick={toggleSort}>
            {getSortIcon()}
          </Button>
        </div>
        <CardDescription>The total amount reimbursed over the total amount billed</CardDescription>
        <Input
          type="text"
          placeholder="Search for a payer..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="mt-2"
        />
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[400px] w-full">
          <BarChart
            accessibilityLayer
            data={filteredChartData}
            layout="vertical"
            height={250}
            margin={{
              right: 100,
              bottom: 0,
            }}
            barSize={40}
            barGap={12}
          >
            <CartesianGrid horizontal={false} />
            <YAxis
              dataKey="payer"
              type="category"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              width={90}
              hide
            />
            <XAxis 
              dataKey="rate" 
              type="number"
              domain={[0, 20]}
              tickFormatter={(value) => `${value}%`}
              ticks={[0, 5, 10, 15, 20]}
            />
            <Bar
              dataKey="rate"
              fill="var(--color-rate)"
            >
              <LabelList
                dataKey="payer"
                position="insideLeft"
                offset={8}
                className="fill-[--color-label]"
                fontSize={12}
              />
              <LabelList
                dataKey="rate"
                position="right"
                offset={8}
                className="fill-foreground"
                fontSize={12}
                formatter={(value: number) => `${value}%`}
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="leading-none text-muted-foreground">
          {searchTerm 
          ? "Showing gross collection rate for searched payer(s)"
              : `Showing ${sortOrder === 'asc' ? 'lowest' : 'highest'} gross collection rate for top 6 payers`}
        </div>
      </CardFooter>
    </Card>
  )
}
