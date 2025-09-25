"use client";
import { addDays, format, startOfMonth, subDays, subMonths } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { DateRange } from "react-day-picker";
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { LoadingOverlay } from "@/components/LoadingOverlay";
import { useUser } from "@/app/providers";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { MetricCard } from "@/components/cards/metric-card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    ColumnDef,
    ColumnFiltersState,
    SortingState,
    VisibilityState,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { ArrowUpDown } from "lucide-react";
import { DateRangePicker } from "@/components/ui/date-range-picker";

const capitalizeWord = (word: string) => {
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
};

const formatName = (name: string) => {
    return name
        .split(" ")
        .filter((part) => part.toLowerCase() !== "none")
        .map(capitalizeWord)
        .join(" ");
};

export interface CardData {
    totalInsurancePaid?: number;
    medianTimeToPayment?: number;
    percentageWithStatus1?: number;
    totalAveragePaidAmountForStatus1?: number;
    // Add other properties as needed
}

interface Underpayment {
    id: string;
    transaction_date: number;
    patient_name: string;
    payer_name: string;
    paid_amount: number;
    variance: number;
    service_date: number;
    underpayment_linker: string;
    linker: string; // Added back
}

export default function UnderpaymentPage() {
    const router = useRouter();
    const [sorting, setSorting] = useState<SortingState>([
        { id: "transaction_date", desc: true },
    ]);
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
        {}
    );
    const [rowSelection, setRowSelection] = useState({});

    const [totalVariance, setTotalVariance] = useState(0);
    const [totalClaims, setTotalClaims] = useState(0);

    const [tableData, setTableData] = useState<Underpayment[]>([]);
    const { user, loading: userLoading } = useUser();

    const columns: ColumnDef<Underpayment>[] = [
        {
            accessorKey: "id",
            header: "ID",
            cell: ({ row }) => {
                const id = row.getValue("id") as string;
                return id.substring(0, 8);
            },
        },
        {
            accessorKey: "transaction_date",
            header: "Transaction Date",
        },
        {
            accessorKey: "patient_name",
            header: "Patient Name",
            cell: ({ row }) => {
                const name = row.getValue("patient_name") as string;
                if (user?.facility === "Willow Medical Group") {
                    return <div className="blur-md"> {formatName(name)} </div>;
                } else {
                    return formatName(name);
                }
            },
        },
        {
            accessorKey: "payer_name",
            header: "Payer Name",
            cell: ({ row }) => {
                const name = row.getValue("payer_name") as string;
                return formatName(name);
            },
        },
        {
            accessorKey: "paid_amount",
            header: "Paid Amount",
            cell: ({ row }) =>
                `$${(row.getValue("paid_amount") as number).toFixed(2)}`,
        },
        {
            accessorKey: "variance",
            header: "Variance",
            cell: ({ row }) =>
                `$${(row.getValue("variance") as number).toFixed(2)}`,
        },
        { accessorKey: "service_date", header: "Service Date" },
    ];

    const table = useReactTable({
        data: tableData,
        columns,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            rowSelection,
        },
    });

    const handleRowClick = (
        patientName: string,
        serviceDate: number,
        underpaymentLinker: string,
        linker: string
    ) => {
        const cleanedName = formatName(patientName);
        if (cleanedName) {
            const formattedName = cleanedName
                .toLowerCase()
                .replace(/\s+/g, "-");
            router.push(
                `/dashboard/underpayments/${formattedName}-${serviceDate}-${underpaymentLinker}-${linker}` // Added linker to the URL
            );
        }
    };

    const [dateRange, setDateRange] = useState<DateRange | undefined>(() => {
        const today = new Date();
        const ninetyDaysAgo = subDays(today, 365);
        return {
            from: ninetyDaysAgo,
            to: today,
        };
    });

    const [underpaymentCardData, setUnderpaymentCardData] = useState<CardData>(
        {}
    );

    const fetchCardData = async () => {
        try {
            const startDate = dateRange?.from
                ? format(dateRange.from, "yyyyMMdd")
                : "";
            const endDate = dateRange?.to
                ? format(dateRange.to, "yyyyMMdd")
                : "";
            const response = await fetch(
                `/api/v1/underpayment-card-data?startDate=${startDate}&endDate=${endDate}`,
                {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );
            const data = await response.json();
            setTotalVariance(data.totalVariance);
            setTotalClaims(data.totalClaims);
            setUnderpaymentCardData(data);
        } catch (error) {
            console.error("Error fetching card data:", error);
        }
    };

    const fetchTableData = async () => {
        try {
            const startDate = dateRange?.from
                ? format(dateRange.from, "yyyyMMdd")
                : "";
            const endDate = dateRange?.to
                ? format(dateRange.to, "yyyyMMdd")
                : "";
            const response = await fetch(
                `/api/v1/underpayment-table?startDate=${startDate}&endDate=${endDate}`,
                {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );
            const data = await response.json();
            setTableData(data);
        } catch (error) {
            console.error("Error fetching table data:", error);
        }
    };

    useEffect(() => {
        fetchCardData();
        fetchTableData();
    }, [dateRange]);

    return (
        <div>
            {userLoading && <LoadingOverlay />}
            <div className="max-w-7xl mx-auto p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <MetricCard
                        title="Total Variance ($)"
                        value={`-$${Math.abs(totalVariance)
                            .toLocaleString("en-US", {
                                style: "currency",
                                currency: "USD",
                            })
                            .slice(1)}`}
                        change={0}
                        info="Total variance in underpayments."
                    />
                    <MetricCard
                        title="Total Claims"
                        value={totalClaims.toString()}
                        change={0}
                        info="Total number of underpayment claims."
                    />
                </div>

                <div className="w-full">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                        <DateRangePicker
                            initialDateFrom={dateRange?.from}
                            initialDateTo={dateRange?.to}
                            onUpdate={({ range }) => {
                                setDateRange(range);
                            }}
                        />
                    </div>
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                {table.getHeaderGroups().map((headerGroup) => (
                                    <TableRow key={headerGroup.id}>
                                        {headerGroup.headers.map((header) => {
                                            return (
                                                <TableHead key={header.id}>
                                                    {header.isPlaceholder
                                                        ? null
                                                        : flexRender(
                                                              header.column
                                                                  .columnDef
                                                                  .header,
                                                              header.getContext()
                                                          )}
                                                </TableHead>
                                            );
                                        })}
                                    </TableRow>
                                ))}
                            </TableHeader>
                            <TableBody>
                                {table.getRowModel().rows?.length ? (
                                    table.getRowModel().rows.map((row) => (
                                        <TableRow
                                            key={row.id}
                                            data-state={
                                                row.getIsSelected() &&
                                                "selected"
                                            }
                                            onClick={() =>
                                                handleRowClick(
                                                    row.getValue(
                                                        "patient_name"
                                                    ),
                                                    row.getValue(
                                                        "service_date"
                                                    ),
                                                    row.original
                                                        .underpayment_linker,
                                                    row.original.linker // Added linker
                                                )
                                            }
                                            className="cursor-pointer hover:bg-gray-100"
                                        >
                                            {row
                                                .getVisibleCells()
                                                .map((cell) => (
                                                    <TableCell key={cell.id}>
                                                        {flexRender(
                                                            cell.column
                                                                .columnDef.cell,
                                                            cell.getContext()
                                                        )}
                                                    </TableCell>
                                                ))}
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell
                                            colSpan={columns.length}
                                            className="h-24 text-center"
                                        >
                                            No results.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                    <div className="flex items-center justify-end space-x-2 py-4">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => table.previousPage()}
                            disabled={!table.getCanPreviousPage()}
                        >
                            Previous
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => table.nextPage()}
                            disabled={!table.getCanNextPage()}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
