"use client"
import { ClaimLifecycle } from "@/constants/types";
import { calculateGrossUnrecovered } from "../fetchers/new-statistics";
import { colorsArray as colors } from "@/utils/chartUtils";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableHeader, TableHead, TableRow, TableBody, TableCell } from "@/components/ui/table";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

export default function UnrecoveredByPayerGraph( {lifecycles}: {lifecycles: ClaimLifecycle[]}) {
    const adjustments = calculateGrossUnrecovered(lifecycles);
    const data = Object.entries(adjustments).map(([key, value], index) => ({
      name: key, // Payer name
      value: value, // Unrecovered amount
      color: colors[index % colors.length], // Use chroma.js colors
    })).sort((a, b) => b.value - a.value);
    const total = data.reduce((sum, item) => sum + item.value, 0);
    
    return (
        <Card className="w-full">
        <div className="grid grid-cols-3 grid-rows-4 h-[300px]">
          {/* Header containing information */}
          <div className="flex flex-col col-span-1 row-span-1">
            <CardHeader className="pb-4">
              <CardTitle>Unrecovered Amounts by Payer</CardTitle>
              <CardDescription>
              Total Unrecovered Amount: ${total.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
              </CardDescription>
            </CardHeader>
          </div>
  
          {/* Table containing information */}
          <div className="col-span-2 row-span-4">
            <div className="h-[300px] overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Payer</TableHead>
                    <TableHead className="text-right">
                      Unrecovered Amount
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((item) => (
                    <TableRow key={item.name}>
                      <TableCell className="font-medium">
                        <span
                          className="inline-block w-3 h-3 rounded-full mr-2"
                          style={{ backgroundColor: item.color }}
                        ></span>
                        {item.name}
                      </TableCell>
                      <TableCell className="text-right">
                        $
                        {item.value.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
  
          {/* Chart information */}
          <div className="col-span-1 row-span-3">
            <ChartContainer config={{}} className="flex h-full w-full">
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
            </ChartContainer>
          </div>
        </div>
      </Card>
    );
}