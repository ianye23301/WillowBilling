"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ClaimsLogChart from "./ClaimsLogChart";
import { RenderedTable } from "./table/FinalizedClaimsTable";
// import { StageLog, StageLogSnakeCase } from "@/constants/types";
import  { SupabaseLog, SupabaseClaim, SupabasePatientAndClaim } from "@/constants/database.types.wrapper"


export default function ClaimsLog({data}: {data: SupabasePatientAndClaim[] }) {

    /**
   * Generates chart data from stage data.
   * @param {SupabaseClaim[]} stageData - Array of stage log data.
   * @returns {{ stage: string; count: number }[]} Array of objects containing stage and count.
   */
    const generateChartData = (data: SupabasePatientAndClaim[]): { stage: string; count: number }[] => {
      return data.reduce((acc, item) => {
        const existingStage = acc.find((entry: { stage: string; count: number }) => entry.stage === item.stage);
        if (existingStage) {
          existingStage.count += 1;
        } else {
          acc.push({ stage: item.stage, count: 1 });
        }
        return acc;
      }, [] as { stage: string; count: number }[]);
    };


  const chartData = generateChartData(data)
  console.log("Data in index is: ", data)


  return (
    <div className="mx-auto p-6 space-y-6">
      {/* Stages of All Claims Chart */}
      <Card>
        <CardContent className="p-6 pt-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Status of All Claims</h3>
          </div>
          <ClaimsLogChart chartData={chartData} />
        </CardContent>
      </Card>
        <RenderedTable data = {data}/>
    </div>
  );
}
