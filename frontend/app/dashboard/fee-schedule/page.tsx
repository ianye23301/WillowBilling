"use client";

import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { fetchPayerMatrix } from "./fetchers/function";

// Function to calculate background color based on count
const getBackgroundColor = (count: number, maxCount: number) => {
    const logCount = Math.log(count + 1); // Add 1 to avoid log(0)
    const logMaxCount = Math.log(maxCount + 1);
    const intensity = Math.min(logCount / logMaxCount, 1);
    return `rgba(149, 128, 255, ${intensity * 0.5})`;
};

export default function Component() {
    const [searchTerm, setSearchTerm] = useState("");
    const [data, setData] = useState<any[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            const result = (await fetchPayerMatrix()) || [];
            setData(result);
        };
        fetchData();
    }, []);

    // Get unique payers and CPT codes
    const payers = Array.from(new Set(data.map((item) => item.payer_name))).map(
        (payer) => payer.replace(/\b\w/g, (c: string) => c.toUpperCase())
    );
    const cptCodes = Array.from(
        new Set(data.map((item) => item.procedure_code))
    );

    // Filter CPT codes based on search term
    const filteredCptCodes = cptCodes.filter((code) =>
        code.includes(searchTerm)
    );

    // Find the maximum count for color scaling
    const maxCount = Math.max(...data.map((item) => item.occurrences));

    return (
        <div className="mx-auto p-6 space-y-6">
            <Input
                placeholder="Search CPT Code"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm mb-4"
            />
            <ScrollArea className="h-[calc(100vh-10rem)] w-full">
                <div className="inline-block min-w-full align-middle">
                    <div className="overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th
                                        scope="col"
                                        className="sticky left-0 z-10 bg-gray-50 px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        CPT Code
                                    </th>
                                    {payers.map((payer) => (
                                        <th
                                            key={payer}
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 tracking-wider"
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
                                        {payers.map((payer) => {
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
                </div>
                <ScrollBar orientation="horizontal" />
            </ScrollArea>
        </div>
    );
}
