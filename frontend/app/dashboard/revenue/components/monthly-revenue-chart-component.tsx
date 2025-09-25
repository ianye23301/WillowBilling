"use client"
import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Bar,
} from "recharts";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { ChartSimpleGradient } from "@/utils/chartUtils";
import { calculateMonthlyRevenue, MonthlyRevenue } from "../fetchers/graph-fetching";
import { fetchRAData } from "@/lib/supabase/fetch";
import { RAData } from "@/constants/archive/deprecated-supabase-types";
import { Card, CardContent } from "@/components/ui/card";

type ChartData = {
  month?: string;
  provider?: string;
  cpt?: string;
  insurancePaid: number;
  patientPaid: number;
};

export default async function RevenueChartComponent({ data }: { data: ChartData[] }) {

  return (
    <Card> 
      <CardContent className = "p-6 pt-4">
      <div className="flex justify-between items-center mb-4">
      <h3 className="text-lg font-semibold">Revenue per Month</h3>
      </div>
      <ChartContainer
      config={{
        insurancePaid: {
          label: "Insurance Paid",
          color: "hsl(var(--primary))",
        },
      }}
      className="h-[250px] w-full"

    >
        <BarChart
          data={data}
          margin={{ top: 0, right: 20, left: 20, bottom: 0 }}
        >
          <defs>
            <ChartSimpleGradient />
          </defs>
          <CartesianGrid strokeDasharray="2 2" strokeOpacity={0.8} />
          <XAxis dataKey="month" />
          <YAxis tickFormatter={(value) => value.toLocaleString()} />
          <Tooltip content={<ChartTooltipContent />} />
          <Legend />
          <Bar
            dataKey="insurancePaid"
            stackId="a"
            // fill="url(#simpleGradient)"
            fill="var(--color-insurancePaid)"
            name="Insurance Paid"
            // radius={[4, 4, 0, 0]}
          />
        </BarChart>
    </ChartContainer>

      </CardContent>




    </Card>


  );
};


