'use client'

import { useContext, useEffect, useState } from 'react'
import { Checkbox } from "@/components/ui/checkbox"
import { ClaimLifecycle, Claim, Service, Filters, TableSettings } from '@/constants/types'
import { DateRangePicker } from '@/components/ui/date-range-picker'
import ClaimsTable from './components/claimsTable'
import { DateRange } from 'react-day-picker'
import { Heading } from '@/components/ui/heading'
import { Separator } from '@/components/ui/separator'
import { setDate } from 'date-fns'
import { getFilteredLifecycles, getLifeCycles } from './fetchers/functions'
import { LoadingOverlay } from '@/components/LoadingOverlay'
import { useRouter, useSearchParams } from "next/navigation";
import { createDateFromYYYYMMDD, date2YYYYMMDD } from '@/functions/dates'
import FilterModal from './components/filterModal'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useUser } from '@/app/providers'
import { off } from 'process'
import { defaultInitialDate, defaultEndDate } from '@/constants/data'


interface lifecycleParams {
    startDate: number | undefined;
    endDate: number | undefined;
    name: string | undefined;
}



export default function ClaimSearch() {
    const searchParams = useSearchParams();
    const { user, loading: userLoading } = useUser();
    const [claimLifecycles, setClaimLifecycles] = useState<ClaimLifecycle[] | null>(null)


    const [tableSettings, setTableSettings] = useState<TableSettings>({
        sortColumn: searchParams.get('sortBy') ?? "serviceDate",  // Use nullish coalescing to provide a fallback for null/undefined
        sortOrder: searchParams.get('dir') ?? "DESC",             // Use nullish coalescing
        offset: parseInt(searchParams.get("page") ?? "1")
    });

    useEffect(() => {
        console.log("User is :", user)
    }, [user])



    const [filters, setFilters] = useState<Filters>({
        patientName: searchParams.get('patientName') ?? "",
        denied: searchParams.get("denied") ? true : false,
        dateRange: searchParams.get("from") ? {
            from: parseInt(searchParams.get("from") as string),
            to: parseInt(searchParams.get("to") as string)
        } : {
            from: defaultInitialDate,
            to: date2YYYYMMDD(new Date())
        },
        checkDateRange: searchParams.get("checkFrom") ? {
            from: parseInt(searchParams.get("checkFrom") as string),
            to: parseInt(searchParams.get("checkTo") as string)
        } : undefined,
        payers: searchParams.get("payers") ? searchParams.get("payers")?.split("|") : [],
        denialReasons: searchParams.get("carc") ? searchParams.get("carc")?.split("|") : [],
        remarkCodes: searchParams.get("rarc") ? searchParams.get("rarc")?.split("|") : [],

    })

    const [loading, setLoading] = useState(false)
    const router = useRouter()

    useEffect(() => {
        setLoading(true)
        const sortBy = searchParams.get('sortBy');
        const sortOrder = searchParams.get('dir');
        const page = searchParams.get("page")

        if (sortBy && sortOrder && page) {
            setTableSettings({
                offset: parseInt(page),
                sortColumn: sortBy,
                sortOrder: sortOrder
            })
        }

        if (!sortBy && !sortOrder) {
            const sortBy = "serviceDate";
            const dir = "DESC"
            setTableSettings({
                offset: 1,
                sortColumn: sortBy,
                sortOrder: dir
            })
            router.replace(`/dashboard/claims?sortBy=${sortBy}&dir=${dir}&page=1`);
            return
        }
        console.log(filters)


    }, [searchParams, router])

    useEffect(() => {
        const filter = async () => {
            // Build the query parameters dynamically based on the filters
            const queryParams = new URLSearchParams({
                sortBy: tableSettings.sortColumn,
                dir: tableSettings.sortOrder,
            });

            // Conditionally add filter parameters if they are defined
            if (filters.patientName) {
                queryParams.append('patientName', filters.patientName);
            }
            if (filters.dateRange?.from) {
                queryParams.append('from', filters.dateRange.from.toString()); // Assuming you want ISO string format for dates
            }
            if (filters.dateRange?.to) {
                queryParams.append('to', filters.dateRange.to.toString());
            }
            if (filters.denied) {
                queryParams.append('denied', String(filters.denied)); // Convert boolean or number to string
            }
            if (filters.payers && filters.payers.length > 0) {
                // Join the payers array into a comma-separated string
                queryParams.append('payers', filters.payers.join('|'));
            }
            if (filters.checkDateRange?.from) {
                // Join the payers array into a comma-separated string
                queryParams.append('checkFrom', filters.checkDateRange.from.toString()); // Assuming you want ISO string format for dates
            }
            if (filters.checkDateRange?.to) {
                // Join the payers array into a comma-separated string
                queryParams.append('checkTo', filters.checkDateRange.to.toString()); // Assuming you want ISO string format for dates
            }

            if (tableSettings.offset) {
                queryParams.append('page', tableSettings.offset.toString());
            }
            if (filters.denialReasons && filters.denialReasons.length > 0) {
                queryParams.append('carc', filters.denialReasons.join('|'));
            }
            if (filters.remarkCodes && filters.remarkCodes.length > 0) {
                queryParams.append('rarc', filters.remarkCodes.join('|'));
            }

            // Replace the current router path with the new query parameters
            router.replace(`/dashboard/claims?${queryParams.toString()}`);

            // Pass the filter parameters to the API call as well
            const data = await getFilteredLifecycles(
                tableSettings.sortColumn,
                tableSettings.sortOrder,
                tableSettings.offset,
                filters.dateRange?.from,
                filters.dateRange?.to,
                filters.patientName,
                filters.denied,
                filters.payers, // Pass payers array to the API call
                filters.checkDateRange?.from,
                filters.checkDateRange?.to,
                filters.denialReasons,
                filters.remarkCodes
            );
            setLoading(false)
            setClaimLifecycles(data);
        };
        filter();
    }, [tableSettings, filters]);

    const removePayer = (payerToRemove: string) => {
        setFilters((prevFilters) => ({
            ...prevFilters,  // Spread the previous filters state
            payers: prevFilters.payers?.filter(payer => payer !== payerToRemove)  // Remove the specified payer
        }));
    };

    const handleUpload = async () => {
        await getLifeCycles()
    }

    const handleDateRangeUpdate = (values: {
        range: DateRange;
        rangeCompare?: DateRange;
    }) => {
        if (values.range.from && values.range.to) {
            setFilters((prevFilters) => ({
                ...prevFilters,
                dateRange: {
                    from: date2YYYYMMDD(values.range.from), // Assuming you want to convert to YYYYMMDD format
                    to: date2YYYYMMDD(values.range.to),
                },
            }));
        }
    };

    return (
        <div className="container mx-auto p-4">
            {userLoading && <LoadingOverlay />}
            {loading && <LoadingOverlay />}
            <div className='p-2 pb-4'>
                <Heading title='Claims' description='View your claim lifecycles' />
                <Separator className='mt-2' />
                {/* <Button onClick={handleUpload}>Upload</Button> */}
            </div>

            <div className="">
                <div className='flex flex-row justify-between'>
                    <FilterModal filters={filters} setFilters={setFilters} />
                    <DateRangePicker
                        className='mx-3'
                        showCompare={false}
                        onUpdate={handleDateRangeUpdate}
                        
                        initialDateFrom={
                            filters.dateRange
                                ? createDateFromYYYYMMDD(filters.dateRange.from.toString())
                                : new Date()
                        }
                        initialDateTo={
                            filters.dateRange
                                ? createDateFromYYYYMMDD(filters.dateRange.to.toString())
                                : new Date()
                        }
                        align={'start'}
                        popoverPlacement={'left'}
                    />
                </div>
                <div className="my-3 flex flex-wrap gap-2">
                    {/* Display Patient Name Filter */}
                    {filters.patientName && (
                        <Badge key="patientName" className="mr-5">
                            Patient Name: {filters.patientName}
                            <button
                                onClick={() => setFilters((prev) => ({ ...prev, patientName: "" }))}
                                className="ml-2 text-xs"
                            >
                                ✕
                            </button>
                        </Badge>
                    )}

                    {/* Display Denied Status Filter */}
                    {filters.denied && (
                        <Badge key="denied" className="mr-5">
                            Denied: Yes
                            <button
                                onClick={() => setFilters((prev) => ({ ...prev, denied: false }))}
                                className="ml-2 text-xs"
                            >
                                ✕
                            </button>
                        </Badge>
                    )}
                    {/* {filters.checkDateRange && (
                        <Badge key="denied" className="mr-5">
                            Check Date Range: {createDateFromYYYYMMDD(filters.checkDateRange.from.toString()).toLocaleDateString()} - {createDateFromYYYYMMDD(filters.checkDateRange.to.toString()).toLocaleDateString()}
                            <button
                                onClick={() => setFilters((prev) => ({ ...prev, checkDateRange: undefined }))}
                                className="ml-2 text-xs"
                            >
                                ✕
                            </button>
                        </Badge>
                    )} */}



                    {/* Display Payers Filter */}
                    {filters.payers?.map((payer) => (
                        <Badge key={payer} className="mr-5">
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

            {
                claimLifecycles && (
                    <ClaimsTable 
                        filteredClaims={claimLifecycles} 
                        tableSettings={tableSettings} 
                        setTableSettings={setTableSettings}
                    />
                )
            }

        </div>
    )
}
