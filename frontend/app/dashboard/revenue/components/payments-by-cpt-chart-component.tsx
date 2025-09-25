"use client";

import React, { useState } from "react";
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
import { scaleSymlog } from "d3-scale";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { Switch } from "@/components/ui/switch";

interface ChartData {
  cpt: string;
  insurancePaid: number;
  patientPaid: number;
}

interface PaymentsByCPTChartProps {
  data: ChartData[];
}

const PaymentsByCPTChart: React.FC<PaymentsByCPTChartProps> = ({ data }) => {
  const [showCreditPayments, setShowCreditPayments] = useState(false);

  const maxValue = Math.max(
    ...data.map((item) => Math.max(item.insurancePaid, item.patientPaid))
  );

  const symlogScale = scaleSymlog().domain([0, maxValue]).range([0, 1]);

  const generateTicks = (max: number) => {
    const ticks = [0];
    let currentTick = 1;
    while (currentTick < max) {
      ticks.push(currentTick);
      if (currentTick >= 10) {
        const intermediateValue = currentTick * 5;
        if (intermediateValue < max) {
          ticks.push(intermediateValue);
        }
      }
      currentTick *= 10;
    }
    ticks.push(Math.ceil(max));
    return ticks.sort((a, b) => a - b);
  };

  const customTicks = generateTicks(maxValue);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium">Show Patient Payments</span>
          <Switch
            checked={showCreditPayments}
            onCheckedChange={setShowCreditPayments}
          />
        </div>
      </div>
      <ChartContainer
        config={{
          insurancePaid: {
            label: "Insurance Paid",
            color: "hsl(var(--primary))",
          },
          patientPaid: {
            label: "Patient Paid",
            color: "hsl(var(--secondary))",
          },
        }}
        className="h-[214px] w-full" // The weird height is to account for the "Show patient payments" button on the left. 
      >
          <BarChart
            data={data}
            margin={{ top: 0, right: 20, left: 20, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="2 2" strokeOpacity={0.8} />
            <XAxis dataKey="cpt" height={60} tick={{ fontSize: 10 }} />
            <YAxis
              domain={[0, maxValue]}
              width={80}
              ticks={customTicks}
              tickFormatter={(value) => value.toLocaleString()}
            />
            <Tooltip content={<ChartTooltipContent />} />
            <Legend />
            <Bar
              dataKey="insurancePaid"
              stackId="a"
              fill="var(--color-insurancePaid)"
              name="Insurance Paid"
            />
            {showCreditPayments && (
              <Bar
                dataKey="patientPaid"
                stackId="a"
                fill="orange"
                name="Patient Paid"
              />
            )}
          </BarChart>
      </ChartContainer>
    </div>
  );
};

export default PaymentsByCPTChart;