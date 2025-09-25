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
import { calculatePaymentsBySegment } from "../fetchers/graph-fetching";
import { RAData } from "@/constants/archive/deprecated-supabase-types";

interface ChartData {
    provider: string;
    insurancePaid: number;
    patientPaid: number;
}

export default function PaymentsBySegmentChart({data}: {data: ChartData[]}) {

    const truncateLabel = (label: string) => {
        return label.length > 10 ? label.substring(0, 7) + "..." : label;
    };

    // Find the maximum value in the data
    const maxValue = Math.max(
        ...data.map((item) => Math.max(item.insurancePaid, item.patientPaid))
    );

    // Modify generateTicks function for linear scale
    const generateTicks = (max: number) => {
        const tickCount = 5;
        const step = Math.ceil(max / tickCount);
        const ticks = [];
        for (let i = 0; i <= tickCount; i++) {
            ticks.push(i * step);
        }
        return ticks;
    };

    const customTicks = generateTicks(maxValue);

    return (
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
            className="h-[250px] w-full"
        >
                {/* Custom margins to match the previous chart */}
                <BarChart data={data} margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="2 2" strokeOpacity={0.8} />
                    <XAxis
                        dataKey="provider"
                        interval={0}
                        angle={-45}
                        textAnchor="end"
                        height={60}
                        tick={{ fontSize: 10 }}
                        tickFormatter={truncateLabel}
                    />
                    <YAxis
                        // scale={symlogScale}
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
                        // radius={[4, 4, 0, 0]}
                    />
                </BarChart>
        </ChartContainer>
    );
};


