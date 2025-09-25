"use client";
import { OldClaimLifecycle } from "../fetchers/temp-types";
// import { sumDenied } from "../fetchers/new-statistics";
import { sumDenied } from "../fetchers/statistics";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Bar } from "recharts";
import { ClaimLifecycle } from "@/constants/types";

export default function UnrecoveredGrossDenied({
  lifecycles, dateFrom, dateTo
}: {
  lifecycles: ClaimLifecycle[];
  dateFrom: Date;
  dateTo: Date;
}) {
  console.log("Lifecycles are: ", lifecycles[0])
  const denied = sumDenied(lifecycles, dateFrom, dateTo);
  const chartData = Object.keys(denied).length > 0
    ? Object.keys(denied).map((key) => ({
        field: key,
        deniedAmount: denied[key],
      }))
    : [];
  // const sumDeniedData = sumDenied(data, dateRange.from!, dateRange.to!);
  return (
    <Card className="w-full mx-auto">
      <div className="flex flex-row justify-between">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">
            Unrecovered Gross Denied
          </CardTitle>
        </CardHeader>
      </div>

      <CardContent>
        <ChartContainer
          config={{
            deniedAmount: {
              label: "Denied Amount",
              color: "hsl(var(--primary))",
            },
          }}
          className="h-[200px] w-full"
        >
          <BarChart
            data={chartData}
            margin={{ top: 0, right: 20, left: 20, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="2 2" strokeOpacity={0.8} />
            <XAxis dataKey="field" />
            <YAxis tickFormatter={(value) => value.toLocaleString()} />
            <Tooltip content={<ChartTooltipContent />} />
            <Bar
              dataKey="deniedAmount"
              fill="var(--color-deniedAmount)"
              name="Denied Amount ($)"
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
