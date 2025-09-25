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
import { ArrowDownNarrowWide, ArrowUpNarrowWide } from "lucide-react"
import { ChevronsUpDown } from 'lucide-react';

const chartConfig = {
  days: {
    label: "Days",
    color: "hsl(var(--chart-1))",
  },
  label: {
    color: "hsl(var(--background))",
  },
} satisfies ChartConfig

import { colorsArray } from "@/utils/chartUtils"

export function TimeToPay({ data }: { data: Array<{ payer_name: string, average_time_to_pay: number }> }) {
  const [searchTerm, setSearchTerm] = useState("")
  const [sortAscending, setSortAscending] = useState(false)

  const filteredChartData = useMemo(() => {
    return data
      .filter(item => item.payer_name.toLowerCase().includes(searchTerm.toLowerCase()))
      .filter(item => item.average_time_to_pay > 0)
      .sort((a, b) => sortAscending 
        ? a.average_time_to_pay - b.average_time_to_pay
        : b.average_time_to_pay - a.average_time_to_pay)
      .slice(0, 6)
      .map((item, index) => ({
        payer: item.payer_name.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()),
        days: Math.round(item.average_time_to_pay),
        fill: colorsArray[index % colorsArray.length],
      }))
  }, [data, searchTerm, sortAscending])

  const toggleSort = () => setSortAscending(!sortAscending)

  return (
    <Card>
      <CardHeader className="pb-0">
        <div className="flex justify-between items-center">
          <CardTitle>Average Time to Pay</CardTitle>
          <Button variant="ghost" onClick={toggleSort} className = "hover:bg-transparent">
            {sortAscending ? 
            <div className = "flex items-center gap-2">
              <ChevronsUpDown size={16} />
              <div className = "text-xs">Shortest</div>
            </div> : 
            <div className = "flex items-center gap-2">
              <ChevronsUpDown size={16} />
              <div className = "text-xs">Longest</div>
            </div>}
          </Button>
        </div>
        <CardDescription>The average number of days it takes for a payer to reimburse a claim</CardDescription>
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
              dataKey="days" 
              type="number"
            />
            <Bar
              dataKey="days"
            >
              <LabelList
                dataKey="payer"
                position="insideLeft"
                offset={8}
                className="fill-[--color-label]"
                fontSize={12}
              />
              <LabelList
                dataKey="days"
                position="right"
                offset={8}
                className="fill-foreground"
                fontSize={12}
                formatter={(value: number) => `${value} days`}
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="leading-none text-muted-foreground">
          {searchTerm 
            ? "Showing average time to pay for searched payer(s)"
            : `Showing ${sortAscending ? 'shortest' : 'longest'} average time to pay for top 8 payers`}
        </div>
      </CardFooter>
    </Card>
  )
}