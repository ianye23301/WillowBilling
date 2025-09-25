"use client"
import React, { useState, useMemo } from "react";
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
import { Card, CardContent } from "@/components/ui/card";

import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

interface ClaimData {
  date: string;
  claimsSubmitted: number;
}

interface ClaimsSubmittedComponentProps {
  data: ClaimData[];
}

export default function ClaimsSubmittedComponent({ data }: ClaimsSubmittedComponentProps) {
  const [viewMode, setViewMode] = useState<'week' | 'month'>('month');

  const getWeekNumber = (date: Date) => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1));
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1)/7);
  };

  const getFirstDayOfWeek = (year: number, week: number) => {
    const date = new Date(year, 0, 1 + (week - 1) * 7);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(year, 0, diff);
  };

  const aggregatedData = useMemo(() => {
    return data.reduce((acc: { [key: string]: number }, curr) => {
      const date = new Date(curr.date);
      let key: string;
      
      if (viewMode === 'week') {
        const weekNumber = getWeekNumber(date);
        const year = date.getFullYear();
        key = `${year}-W${weekNumber.toString().padStart(2, '0')}`;
      } else {
        key = date.toISOString().slice(0, 7); // YYYY-MM
      }
      
      acc[key] = (acc[key] || 0) + curr.claimsSubmitted;
      return acc;
    }, {});
  }, [data, viewMode]);

  const chartData = useMemo(() => {
    return Object.entries(aggregatedData).map(([key, value]) => ({
      date: key,
      claimsSubmitted: value
    })).sort((a, b) => a.date.localeCompare(b.date));
  }, [aggregatedData]);

  const formatDate = (dateString: string) => {
    if (viewMode === 'week') {
      const [year, week] = dateString.split('-W');
      const weekStart = getFirstDayOfWeek(parseInt(year), parseInt(week));
      return weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } else {
      const date = new Date(dateString);
      return date.toLocaleString('default', { month: 'long', year: 'numeric' });
    }
  };

  const formatXAxis = (tickItem: string) => {
    if (viewMode === 'week') {
      const [year, week] = tickItem.split('-W');
      const weekStart = getFirstDayOfWeek(parseInt(year), parseInt(week));
      return weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } else {
      const date = new Date(tickItem);
      return date.toLocaleString('default', { month: 'short', year: 'numeric' });
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-2 border border-gray-300 rounded shadow">
          <p className="font-semibold">{formatDate(label)}</p>
          <p>Claims Submitted: {payload[0].value.toLocaleString()}</p>
        </div>
      );
    }
    return null;
  };

  const toggleViewMode = () => {
    setViewMode(prevMode => prevMode === 'week' ? 'month' : 'week');
  };

  return ( 
    <Card> 
      <CardContent className="p-6 pt-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Claims Submitted</h3>
          <div className = "flex flex-row gap-x-2">
          <Select onValueChange={(value) => setViewMode(value as 'week' | 'month')} value={viewMode}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Select view" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Weekly View</SelectItem>
              <SelectItem value="month">Monthly View</SelectItem>
            </SelectContent>
          </Select>
          </div>
        </div>
        <ChartContainer
          config={{
            claimsSubmitted: {
              label: "Claims Submitted",
              color: "hsl(var(--primary))",
            },
          }}
          className="h-[250px] w-full"
        >
          <BarChart
            data={chartData}
            margin={{ top: 0, right: 20, left: 20, bottom: 0 }}
          >
            <defs>
              <ChartSimpleGradient />
            </defs>
            <CartesianGrid strokeDasharray="2 2" strokeOpacity={0.8} />
            <XAxis dataKey="date" tickFormatter={formatXAxis} />
            <YAxis tickFormatter={(value) => value.toLocaleString()} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar
              dataKey="claimsSubmitted"
              fill="var(--color-claimsSubmitted)"
              name="Claims Submitted"
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
