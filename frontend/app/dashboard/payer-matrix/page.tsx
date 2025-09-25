"use client";

import React, { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { fetchPayerMatrix } from "./fetchers/function";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

const getBackgroundColor = (count: number, maxCount: number) => {
    const logCount = Math.log(count + 1);
    const logMaxCount = Math.log(maxCount + 1);
    const intensity = Math.min(logCount / logMaxCount, 1);
    return `rgba(149, 128, 255, ${intensity * 0.5})`;
};

export default function Component() {
    const [searchTerm, setSearchTerm] = useState("");
    const [data, setData] = useState<any[]>([]);
    const [selectedPayers, setSelectedPayers] = useState<Set<string>>(
        new Set()
    );
    const tableRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fetchData = async () => {
            const result = (await fetchPayerMatrix()) || [];
            setData(result);
            setSelectedPayers(new Set(result.map((item) => item.payer_name)));
        };
        fetchData();
    }, []);

    const payers = Array.from(new Set(data.map((item) => item.payer_name))).map(
        (payer) => payer.replace(/\b\w/g, (c: string) => c.toUpperCase())
    );
    const cptCodes = Array.from(
        new Set(data.map((item) => item.procedure_code))
    );

    const filteredCptCodes = cptCodes.filter((code) =>
        code.includes(searchTerm)
    );

    const maxCount = Math.max(...data.map((item) => item.occurrences));

    const handlePayerToggle = (payer: string) => {
        setSelectedPayers((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(payer)) {
                newSet.delete(payer);
            } else {
                newSet.add(payer);
            }
            return newSet;
        });
    };

    const displayedPayers = payers.filter((payer) => selectedPayers.has(payer));

    return (
        <div className="mx-auto p-6 space-y-6">
            <div className="flex space-x-4 mb-4">
                <Input
                    placeholder="Search CPT Code"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-sm"
                />
                <Select>
                    <SelectTrigger className="w-[280px]">
                        <SelectValue placeholder="Select Payers" />
                    </SelectTrigger>
                    <SelectContent>
                        <div className="p-2">
                            <div className="mb-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                        setSelectedPayers(new Set(payers))
                                    }
                                    className="mr-2"
                                >
                                    Select All
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setSelectedPayers(new Set())}
                                >
                                    Deselect All
                                </Button>
                            </div>
                            {payers.map((payer) => (
                                <div
                                    key={payer}
                                    className="flex items-center space-x-2 mb-1"
                                >
                                    <Checkbox
                                        id={`payer-${payer}`}
                                        checked={selectedPayers.has(payer)}
                                        onCheckedChange={() =>
                                            handlePayerToggle(payer)
                                        }
                                    />
                                    <label
                                        htmlFor={`payer-${payer}`}
                                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                    >
                                        {payer}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </SelectContent>
                </Select>
            </div>
            <div className="relative">
                <ScrollArea
                    className="w-full"
                    style={{ height: "calc(100vh - 12rem)" }}
                >
                    <div ref={tableRef} className="max-w-full">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50 sticky top-0 z-30">
                                <tr>
                                    <th
                                        scope="col"
                                        className="sticky left-0 z-20 bg-gray-50 px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        CPT Code
                                    </th>
                                    {displayedPayers.map((payer) => (
                                        <th
                                            key={payer}
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                        >
                                            {payer}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredCptCodes.map((code) => (
                                    <tr key={code}>
                                        <td className="sticky left-0 z-10 bg-white px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {code}
                                        </td>
                                        {displayedPayers.map((payer) => {
                                            const item = data.find(
                                                (d) =>
                                                    d.payer_name === payer &&
                                                    d.procedure_code === code
                                            );
                                            return (
                                                <td
                                                    key={`${code}-${payer}`}
                                                    className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
                                                    style={{
                                                        backgroundColor: item
                                                            ? getBackgroundColor(
                                                                  item.occurrences,
                                                                  maxCount
                                                              )
                                                            : "transparent",
                                                    }}
                                                >
                                                    {item ? (
                                                        <>
                                                            <div className="font-semibold">
                                                                $
                                                                {Number(
                                                                    item.allowed_amount
                                                                ).toFixed(2)}
                                                            </div>
                                                            <div className="text-xs text-gray-400">
                                                                Count:{" "}
                                                                {
                                                                    item.occurrences
                                                                }
                                                            </div>
                                                        </>
                                                    ) : (
                                                        "N/A"
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <ScrollBar
                        orientation="horizontal"
                        className="h-4 bg-gray-100"
                        forceMount
                    />
                </ScrollArea>
            </div>
        </div>
    );
}
