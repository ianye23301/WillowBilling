"use client"

import * as React from "react"
import { TrendingUp } from "lucide-react"
import { Label, Pie, PieChart, Cell, Tooltip, TooltipProps } from "recharts"
import { ChartTooltipContent } from "@/components/ui/chart"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

interface PayerData {
  payer_name: string;
  total_billed: number;
  total_paid: number;
  line_items: number;
}

interface PayerMixChartProps {
  data: PayerData[];
}

const CustomTooltip = ({ active, payload }: TooltipProps<number, string>) => {
  if (active && payload && payload.length) {
    return (
      <Card className="bg-background border p-2 shadow-md">
        <p className="font-semibold text-sm">{payload[0].name}</p>
        <p className="text-xs text-muted-foreground">
          Amount: ${payload[0].value?.toLocaleString()}
        </p>
      </Card>
    );
  }

  return null;
};

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export function PayerMixChart({ data }: PayerMixChartProps) {
  const totalBilled = React.useMemo(() => {
    return data.reduce((acc, curr) => acc + curr.total_billed, 0)
  }, [data])

  const chartData = React.useMemo(() => {
    return data.map(item => ({
      name: item.payer_name,
      value: item.total_billed
    }))
  }, [data])

  return (
    <Card className="flex flex-col border-none shadow-none">
      <CardHeader className="items-center pb-0">
        <CardTitle>Payer Mix</CardTitle>
        <CardDescription>Total Billed Amount Distribution</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <div className="mx-auto aspect-square max-h-[250px]">
          <PieChart width={250} height={250}>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={80}
              outerRadius={100}
              fill="#8884d8"
              paddingAngle={5}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
              <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    return (
                      <text
                        x={viewBox.cx}
                        y={viewBox.cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        <tspan
                          x={viewBox.cx}
                          y={viewBox.cy}
                          className="fill-foreground text-xl font-bold"
                        >
                          ${totalBilled.toLocaleString()}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 24}
                          className="fill-muted-foreground"
                        >
                          Total Billed
                        </tspan>
                      </text>
                    )
                  }
                }}
              />
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </div>
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 font-medium leading-none">
          Top payer: {data[0]?.payer_name}
        </div>
        <div className="leading-none text-muted-foreground">
          Showing distribution of total billed amounts
        </div>
      </CardFooter>
    </Card>
  )
}