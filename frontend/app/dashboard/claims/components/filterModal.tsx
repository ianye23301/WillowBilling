"use client"
import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTrigger, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';
import { Filter } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Input } from "@/components/ui/input";
import { Button } from '@/components/ui/button';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Filters, DateRange } from '@/constants/types';
import { date2YYYYMMDD, createDateFromYYYYMMDD, createDateFromYYYYMMDDNumber } from '@/functions/dates';
import { Badge } from '@/components/ui/badge';
import { create } from 'domain';
import { defaultEndDate, defaultInitialDate } from '@/constants/data';
import { setServers } from 'dns';

// Predefined array of payers
const payerOptions = ['AETNA', 'CA BS', 'COMMUNITY HEALTH CENTER NETWORK', 'CA MEDICAID', 'MEDICAID OF CALIFORNIA',
    'ANTHEM', 'ALAMEDA ALLIANCE FOR HEALTH', 'HEALTH PLAN OF SAN MATEO', 'UHC', 'STATE OF CALIFORNIA - DEPARTMENT OF HEALTH CARE SERVICES',
    'JOHN MUIR', 'HILL PHYSICIANS MEDICAL GROUP', 'UNITED MEDICAL RESOURCES', "ANTHEM BC LIFE & HEALTH INS CO", "BLUE CROSS OF CALIFORNIA (CA)",
    "Blue Shield of California", "CALIFORNIA PHYSICIANS SERVICE DBA BLUE SHIELD CA", "CA MEDI-CAL", "Cigna", "HEALTH PLAN OF SAN JOAQUIN",
    "JOHN MUIR HEALTH PHYSICIAN NETWORK", "OXFORD HEALTH", "PGBA,LLC", "UHC GOVERNMENT EMPLOYEES HEALTH ASSOC", "UMR",
    "UMR FORMERLY COMMONWEALTH ADMINISTRATORS, LLC", "UMR (FORMERLY WAUSAU)", "UMR - SAN ANTONIO (FORMERLY BENEFIT PLANNERS)", "UMR SUTTERSELECT",
    "UNITEDHEALTHCARE", "UNITED HEALTHCARE INSURANCE COMPANY", "UNITED HEALTHCARE OF ALL STATES", "UNITEDHEALTHCARE OF CALIFORNIA INC", "United Medical Resources", "WAUSAU"];

interface FilterProps {
    filters: Filters;
    setFilters: React.Dispatch<React.SetStateAction<Filters>>;
}

const FilterModal = ({ filters, setFilters }: FilterProps) => {
    const [dateRange, setDateRange] = useState<DateRange>(
        filters.dateRange ? { from: createDateFromYYYYMMDDNumber(filters.dateRange.from), to: createDateFromYYYYMMDDNumber(filters.dateRange.to) } : {
            from: createDateFromYYYYMMDD(defaultInitialDate.toString()),
            to: createDateFromYYYYMMDD(defaultEndDate.toString())
        }
    );
    const [dateFilter, setDateFilter] = useState(filters.checkDateRange ? true : false);
    const [denied, setDenied] = useState(false);
    const [searchName, setSearchName] = useState<string | undefined>(filters.patientName);
    // const [adjustment, setAdjustment] = useState<string | undefined>(filters.denialReasons)
    const [payers, setPayers] = useState<string[]>(filters.payers ? filters.payers : []); // State to store selected payers
    const [open, setOpen] = useState(false);
    const [checkDateRange, setCheckDateRange] = useState(filters.checkDateRange ? { from: createDateFromYYYYMMDDNumber(filters.checkDateRange.from), to: createDateFromYYYYMMDDNumber(filters.checkDateRange.to) } : {
        from: createDateFromYYYYMMDD(defaultInitialDate.toString()),
        to: createDateFromYYYYMMDD(defaultEndDate.toString())
    })

    useEffect(() => {
        if (filters.dateRange) {
            setDateRange({ from: createDateFromYYYYMMDDNumber(filters.dateRange.from), to: createDateFromYYYYMMDDNumber(filters.dateRange.to) })
        }
        if (filters.checkDateRange) {
            setCheckDateRange({ from: createDateFromYYYYMMDDNumber(filters.checkDateRange.from), to: createDateFromYYYYMMDDNumber(filters.checkDateRange.to) })
        }
        setSearchName(filters.patientName)
        setDenied(filters.denied ?? false)
        setPayers(filters.payers ?? [])
    }, [filters])

    const handleDateRangeUpdate = (values: {
        range: DateRange;
        rangeCompare?: DateRange;
    }) => {
        if (values.range.from && values.range.to) {
            setDateRange({ from: values.range.from, to: values.range.to });
        }
    };

    const handleCheckRangeUpdate = (values: {
        range: DateRange;
        rangeCompare?: DateRange;
    }) => {
        if (values.range.from && values.range.to) {
            setCheckDateRange({ from: values.range.from, to: values.range.to });
        }
    };

    const toggleDateFilter = () => {
        setDateFilter(!dateFilter);
        setCheckDateRange({
            from: createDateFromYYYYMMDD(defaultInitialDate.toString()),
            to: createDateFromYYYYMMDD(defaultEndDate.toString())
        })
    };

    const handlePayerChange = (payer: string) => {
        setPayers((prevPayers) =>
            prevPayers.includes(payer)
                ? prevPayers.filter((p) => p !== payer) // Remove payer if already selected
                : [...prevPayers, payer] // Add payer if not selected
        );
    };
    const removePayer = (payer: string) => {
        setPayers((prevPayers) => prevPayers.filter((p) => p !== payer));
    };

    const handleSaveFilters = () => {
        setOpen(false);
        let filterRange;
        let checkRange;
        if (dateRange) {
            filterRange = {
                from: date2YYYYMMDD(dateRange.from),
                to: date2YYYYMMDD(dateRange.to),
            };
        }
        if (checkDateRange) {
            checkRange = {
                from: date2YYYYMMDD(checkDateRange.from),
                to: date2YYYYMMDD(checkDateRange.to),
            }
        }
        setFilters({
            patientName: searchName,
            dateRange: filterRange,
            denied: denied,
            payers: payers, // Add selected payers to the filters
            checkDateRange: checkRange
        });
    };

    return (
        <div>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild onClick={() => setOpen(true)}>
                    <Card className="bg-gray-50 inline-flex flex-row items-center py-2 text-sm cursor-pointer px-4 my-2">
                        <Filter className="mr-2 w-4 h-4" />
                        <span>Filter</span>
                    </Card>

                </DialogTrigger>

                <DialogContent className="">
                    <DialogHeader>
                        <DialogTitle>Add search filters</DialogTitle>
                        <DialogDescription>
                            Click save to update your preferences.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col gap-6">
                        {/* Date Filter Section */}
                        <div className="flex flex-col gap-4">
                            <div className="flex flex-row justify-between items-center">

                            </div>
                            <DateRangePicker
                                showCompare={false}
                                onUpdate={handleDateRangeUpdate}
                                initialDateFrom={
                                    dateRange.from
                                        ? dateRange.from
                                        : new Date()
                                }
                                initialDateTo={
                                    dateRange.to
                                        ? dateRange.to
                                        : new Date()
                                }
                                forceSmallScreen={true}
                                align={'start'}
                                popoverPlacement={'right'}
                            />

                        </div>

                        {/* Patient Name Section */}
                        <div className="flex flex-col gap-2">
                            <div className="text-md font-medium">Patient Name</div>
                            <Input
                                placeholder="Enter patient name"
                                value={searchName}
                                onChange={(e) => setSearchName(e.target.value)} // Update state on input change
                                className="col-span-3"
                            />
                        </div>

                        {/* Denied Filter Section */}
                        <div className="flex flex-row justify-between items-center">
                            <div className="text-md font-medium">Search only previously denied</div>
                            <Switch
                                id="denied-filter-toggle"
                                checked={denied}
                                onCheckedChange={() => setDenied(!denied)}
                            />
                        </div>

                        {/* Payer Selection Section */}
                        <div className="flex flex-col gap-2">
                            <div className="text-md font-medium">Specify Payers</div>
                            <Select>
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select payers..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {payerOptions.map((payer) => (
                                        <div key={payer} className="flex items-center gap-2 px-4 py-2 text-sm">
                                            <Checkbox
                                                checked={payers.includes(payer)}
                                                onCheckedChange={() => handlePayerChange(payer)}
                                            />
                                            <span>{payer}</span>
                                        </div>
                                    ))}
                                </SelectContent>
                            </Select>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {payers.map((payer) => (
                                    <Badge key={payer} className="flex items-center gap-1">
                                        {payer}
                                        <button
                                            onClick={() => removePayer(payer)}
                                            className="ml-2 text-xs "
                                        >
                                            ✕
                                        </button>
                                    </Badge>
                                ))}
                            </div>
                        </div>
                        <div>
                            <div className='flex flex-row'>
                                <div className="text-md font-medium mr-5">Filter by check date</div>
                                <Switch
                                    id="date-filter-toggle"
                                    checked={dateFilter}
                                    onCheckedChange={toggleDateFilter}
                                />
                            </div>
                            {
                                dateFilter && <DateRangePicker
                                    showCompare={false}
                                    onUpdate={handleCheckRangeUpdate}
                                    initialDateFrom={
                                        (checkDateRange.from)
                                    }
                                    initialDateTo={
                                        (checkDateRange.to)
                                    }
                                    forceSmallScreen={true}
                                    align={'start'}
                                    popoverPlacement={'right'}
                                />
                            }
                        </div>
                    </div>

                    <DialogFooter className="mt-6">
                        <Button type="submit" onClick={handleSaveFilters}>
                            Save changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default FilterModal;
