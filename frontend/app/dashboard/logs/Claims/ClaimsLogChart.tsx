"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { ClaimLifecycle } from "@/constants/types";
import { StageLog } from "@/constants/types";

export default function ClaimsLog({chartData}: {chartData: { stage: string; count: number }[]}) {




  const [processedChartData, setProcessedChartData] = useState(chartData);
  useEffect(() => {
    const stageMapping = {
      "superbill-received": "Received Superbills",
      "claim-submitted": "Submitted Claims",
      "claim-rejected": "Rejected Claims",
      "claim-denied": "Denied Claims",
      "claim-resubmitted": "Resubmitted Claims",
      "claim-appealed": "Appealed Claims",
      "claim-approved": "Approved Claims",
    };

    const allStages = Object.values(stageMapping);

    const updatedChartData = allStages.map(stylizedStage => {
      const originalStage = Object.keys(stageMapping).find(key => stageMapping[key as keyof typeof stageMapping] === stylizedStage);
      const existingData = chartData.find(item => item.stage === originalStage);
      return existingData 
        ? { ...existingData, stage: stylizedStage }
        : { stage: stylizedStage, count: 0 };
    });

    setProcessedChartData(updatedChartData);
  }, [chartData]);
  return (
    <ChartContainer
      config={{
        count: {
          label: "Total Volume",
          color: "hsl(var(--primary))",
        },
      }}
      className="h-[150px] w-full" // Ensure it is full width
    >
      <BarChart
        data={processedChartData}
        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="2 2" strokeOpacity={0.8} />
        <XAxis dataKey="stage" />
        <YAxis tickFormatter={(value) => value.toLocaleString()} />
        <Tooltip content={<ChartTooltipContent />} />
        <Bar
          dataKey="count"
          name="Total Volume"
          stackId="a"
          fill="#8271EB"
          animationBegin={0}
          animationDuration={400}
        />
        <Bar
          dataKey="firstPassthrough"
          name="First Passthrough"
          stackId="a"
          fill="#8271EB"
          animationBegin={0}
          animationDuration={400}

        />
        <Bar
          dataKey="multiplePassthrough"
          name="Multiple Passthrough"
          stackId="a"
          fill="orange"
          animationBegin={400}

        />
      </BarChart>
    </ChartContainer>
  );
}
