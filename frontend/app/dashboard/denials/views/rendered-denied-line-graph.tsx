"use client"
import { ClaimLifecycle } from "@/constants/types";
import { useState, useMemo } from "react";
import { calculateInitialGrossDeniedByCategory } from "../fetchers/new-statistics";
import { colorsArray as colors } from "@/utils/chartUtils";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ChartContainer } from "@/components/ui/chart";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { denialCodesMap } from "@/constants/mappings";
import { format, eachDayOfInterval, eachWeekOfInterval, eachMonthOfInterval, eachYearOfInterval, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear } from 'date-fns';
import { parseServiceDate } from "@/lib/dateUtils";

interface DataEntry {
    serviceDate: number;
    deniedAmount: number;
}

interface DataMap {
    [adjustmentCode: string]: DataEntry[];
}

interface ChartDataPoint {
    [key: string]: string | number;
    timeKey: string;
}


export default function RenderedDeniedLineGraph({ lifecycles, dateFrom, dateTo }: { lifecycles: ClaimLifecycle[], dateFrom: Date, dateTo: Date }) {
    const data: DataMap = calculateInitialGrossDeniedByCategory(lifecycles);
    console.log("Data from RenderedDeniedLineGraph", data);
    const [selectedCodes, setSelectedCodes] = useState<string[]>([]);
    const availableCodes = Array.from(new Set(
        Object.entries(data).flatMap(([code, entries]) =>
            entries.some(({ deniedAmount }) => deniedAmount > 0) ? [code] : []
        )
    ));

    const codeColors = Object.fromEntries(availableCodes.map((code, index) => [code, colors[index % colors.length]]));

    const chartConfig = Object.fromEntries(
        selectedCodes.map(code => [code, { label: code, color: codeColors[code] }])
    );

    const handleCodeToggle = (code: string) => {
        setSelectedCodes(prev =>
            prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]
        );
    };

    const handleClearAllCodes = () => {
        setSelectedCodes([]);
    };

    const filterOptions = useMemo(() => availableCodes.map(code => ({
        value: code,
        label: `${code}: ${denialCodesMap[code.split('-')[1] as keyof typeof denialCodesMap
        ]}`
    })), [availableCodes]);

    const chartData = useMemo(() => {
        const dataEntries = Object.entries(data);
        const allCodes = Object.keys(data);

        let timeIntervals: Date[];
        let formatKey: string;
        let getIntervalStart: (date: Date) => Date;

        const dayDiff = Math.abs(dateTo.getTime() - dateFrom.getTime()) / (1000 * 60 * 60 * 24);
        let timeResolution: 'daily' | 'weekly' | 'monthly' | 'yearly';
        if (dayDiff <= 7) timeResolution = 'daily';
        else if (dayDiff <= 30) timeResolution = 'weekly';
        else if (dayDiff <= 365) timeResolution = 'monthly';
        else timeResolution = 'yearly';

        switch (timeResolution) {
            case 'yearly':
                timeIntervals = eachYearOfInterval({ start: dateFrom, end: dateTo });
                formatKey = 'yyyy';
                getIntervalStart = startOfYear;
                break;
            case 'monthly':
                timeIntervals = eachMonthOfInterval({ start: dateFrom, end: dateTo });
                formatKey = 'MMM yyyy';
                getIntervalStart = startOfMonth;
                break;
            case 'weekly':
                timeIntervals = eachWeekOfInterval({ start: dateFrom, end: dateTo });
                formatKey = 'MMM d';
                getIntervalStart = startOfWeek;
                break;
            case 'daily':
            default:
                timeIntervals = eachDayOfInterval({ start: dateFrom, end: dateTo });
                formatKey = 'MMM d';
                getIntervalStart = (date) => date;
        }

        const aggregatedData: ChartDataPoint[] = timeIntervals.map(intervalStart => {
            const intervalEnd = timeResolution === 'yearly' ? endOfYear(intervalStart) :
                timeResolution === 'monthly' ? endOfMonth(intervalStart) :
                    timeResolution === 'weekly' ? endOfWeek(intervalStart) : intervalStart;

            const intervalData: ChartDataPoint = { timeKey: format(intervalStart, formatKey) };
            allCodes.forEach(code => {
                intervalData[code] = 0;
            });

            dataEntries.forEach(([adjustmentCode, entries]) => {
                entries.forEach(({ serviceDate, deniedAmount }) => {
                    const serviceDateObj = parseServiceDate(serviceDate);
                    if (serviceDateObj >= intervalStart && serviceDateObj <= intervalEnd) {
                        intervalData[adjustmentCode] = (intervalData[adjustmentCode] as number) + deniedAmount;
                    }
                });
            });

            return intervalData;
        });

        return aggregatedData;
    }, [data]);

    const [selectedCodesString, setSelectedCodesString] = useState<string>('');




    return (
        <Card className="w-full">
            <CardHeader>
                <div className='flex flex-row justify-between'>
                    <div className='flex flex-col'>
                        <CardTitle>Initial Gross Denied (by category)</CardTitle>
                        <CardDescription className='pt-2 pb-2'>View the main reasons for initial denials</CardDescription>
                    </div>
                    <div className="flex flex-row" >


                        <Button onClick={handleClearAllCodes} variant="outline" size="sm" disabled={selectedCodes.length === 0}>
                            Clear All
                        </Button>
                        {/* <FilterBox
                    filterKey="denialCodes"
                    title="Select Denial Codes"
                    options={filterOptions}
                    setFilterValue={(value) => {
                        if (value) { 
                            const array = (value as string).split('.')
                            setSelectedCodes(array);
                        }
                        else { 
                            setSelectedCodes([]);
                        }

                        setSelectedCodesString(value as string);
                        return Promise.resolve(new URLSearchParams());
                    }}
                    filterValue={selectedCodesString}
                /> */}
                    </div>

                </div>
                <div className="flex items-center space-x-4">
                    <div className="flex flex-wrap gap-2">
                        {availableCodes.map((code) => (
                            <div key={code} className="flex items-center space-x-2">
                                <Checkbox
                                    id={code}
                                    checked={selectedCodes.includes(code)}
                                    onCheckedChange={() => handleCodeToggle(code)}
                                />
                                <Label
                                    htmlFor={code}
                                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                    style={{ color: codeColors[code] }}
                                >
                                    {code}
                                </Label>
                            </div>
                        ))}
                    </div>

                </div>
            </CardHeader>
            <CardContent>
                <ChartContainer
                    config={chartConfig}
                    className="h-[250px] w-full"
                >
                    <LineChart data={chartData} margin={{ top: 0, right: 20, left: 20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="timeKey" />
                        <YAxis />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Legend />
                        {selectedCodes.map((code) => (
                            <Line
                                key={code}
                                type="monotone"
                                dataKey={code}
                                stroke={codeColors[code]}
                                activeDot={{ r: 8 }}
                                name={`${code}: ${denialCodesMap[code.split('-')[1] as keyof typeof denialCodesMap
                                ]}`}
                            />
                        ))}
                    </LineChart>
                </ChartContainer>
            </CardContent>
        </Card>
    );
}