import { createClient as createDatabaseClient } from "@/utils/supabase/database";
import { ClaimLifecycle, Claim, Service } from "@/constants/types";
import { start } from "repl";

// Initialize Supabase client
const supabase = createDatabaseClient();


const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const day = date.getDate().toString().padStart(2, "0");
    return `${year}${month}${day}`; // YYYYMMDD
};

// Function to split date range into 3-month intervals
function splitDateRangeBySixMonths(
    startDate: number,
    endDate: number
): { startDate: number; endDate: number }[] {
    const ranges: { startDate: number; endDate: number }[] = [];
    let currentStartDate = startDate;
    console.log(startDate)
    console.log(endDate)

    while (currentStartDate <= endDate) {
        let year = Math.floor(currentStartDate / 10000);
        let month = Math.floor((currentStartDate % 10000) / 100);
        let day = currentStartDate % 100;

        // Move forward by 3 months
        month += 6;
        if (month > 12) {
            year += Math.floor(month / 12);
            month = month % 12;
            if (month === 0) month = 12; // Handle December
        }

        // Calculate the end date for this 3-month period
        let nextEndDate = year * 10000 + month * 100 + day;

        // Adjust for month lengths and leap years
        const daysInMonth = new Date(year, month, 0).getDate();
        if (day > daysInMonth) {
            nextEndDate = year * 10000 + month * 100 + daysInMonth;
        }

        // Ensure we don't go past the overall end date
        nextEndDate = Math.min(nextEndDate, endDate);

        ranges.push({
            startDate: currentStartDate,
            endDate: nextEndDate
        });

        // Move to the next period
        currentStartDate = nextEndDate + 1;
    }

    // console.log("Ranges are: ", ranges)

    return ranges;
}

// Function to fetch all claims and related services from Supabase for a given date range
async function fetchAllClaimsWithServices(startDate: number, endDate: number): Promise<Claim[]> {
    console.log(startDate)
    console.log(endDate)
    const { data, error } = await supabase
        .rpc('fetch_claims_with_services_v3', { start_date: startDate, end_date: endDate }); // Call the SQL function

    if (error) {
        console.error('Error fetching claims with services:', error);
        return [];
    }
    return data.map((claim: any) => ({
        status: claim.status,
        payer_name: claim.payer_name,
        transaction_date: claim.transaction_date,
        billedAmount: claim.billed_amount,
        paidAmount: claim.paid_amount,
        patient_name: claim.patient_name,
        totalAdjustment: claim.total_adjustment,
        patientResponsibility: claim.patient_responsibility,
        linker: claim.linker,
        patientId: claim.patient_id,
        claim_id: claim.claim_id,
        serviceDate: claim.service_date,
        services: claim.ian_service_lines.map((service: any) => ({
            procedureCode: service.procedure_code,
            billedAmount: service.billed_amount,
            deductible: service.deductible,
            copay: service.copay,
            coinsurance: service.coinsurance,
            paidAmount: service.paid_amount,
            adjustments: service.adjustments || [],
            remarks: service.remarks || [],
            modifiers: service.modifiers || []
        }))
    }));
}



// Function to fetch all claims and related services from Supabase for a given date range
async function fetchAllClaimsWithServicesAndPatient(startDate: number, endDate: number, patientName: string): Promise<Claim[]> {
    const { data, error } = await supabase
        .rpc('fetch_claims_with_services_by_patient', { start_date: startDate, end_date: endDate, patient_input_name: patientName }); // Call the SQL function

    if (error) {
        console.error('Error fetching claims with services:', error);
        return [];
    }
    return data.map((claim: any) => ({
        status: claim.status,
        payer_name: claim.payer_name,
        transaction_date: claim.transaction_date,
        billedAmount: claim.billed_amount,
        paidAmount: claim.paid_amount,
        patient_name: claim.patient_name,
        totalAdjustment: claim.total_adjustment,
        patientResponsibility: claim.patient_responsibility,
        linker: claim.linker,
        claim_id: claim.claim_id,
        serviceDate: claim.service_date,
        patientId: claim.patient_id,
        services: claim.ian_service_lines.map((service: any) => ({
            procedureCode: service.procedure_code,
            billedAmount: service.billed_amount,
            deductible: service.deductible,
            copay: service.copay,
            coinsurance: service.coinsurance,
            paidAmount: service.paid_amount,
            adjustments: service.adjustments || [],
            remarks: service.remarks || [],
            modifiers: service.modifiers || []
        }))
    }));
}

export const parseName = (name: string) => {
    const nameArray = name.split(' ')
    return nameArray
        .filter((name) => name !== "None")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()) // Title case conversion
        .join(' ')
}
// Function to build the lifecycle JSON for all claims in the date range
async function buildClaimLifecycles(startDate: number, endDate: number, patientName?: string): Promise<ClaimLifecycle[]> {

    const threeMonthRanges = splitDateRangeBySixMonths(startDate, endDate); // Split the date range
    let allLifecycles: ClaimLifecycle[] = []; // Final list to hold all lifecycles

    for (const range of threeMonthRanges) {
        const rangeStartDate = range.startDate; // Start date in YYYYMMDD
        const rangeEndDate = range.endDate; // End date in YYYYMMDD

        // Fetch claims and services for the current 3-month range

        let claims
        if (patientName) {
            console.log("GOT HERE")
            claims = await fetchAllClaimsWithServicesAndPatient(rangeStartDate, rangeEndDate, patientName);
        } else {
            claims = await fetchAllClaimsWithServices(rangeStartDate, rangeEndDate);
        }



        const lifecycleMap: { [key: string]: ClaimLifecycle } = {}; // Store grouped lifecycles

        // Group claims by service date and patient name
        for (const claim of claims) {
            const lifecycleKey = `${claim.serviceDate}-${claim.patient_name}-${claim.payer_name}`;

            // Check if lifecycle for this patient and service date exists
            if (!lifecycleMap[lifecycleKey]) {
                lifecycleMap[lifecycleKey] = {
                    serviceDate: claim.serviceDate,
                    patientName: claim.patient_name,
                    patientId: "",
                    payerName: "",
                    claims: [],
                    denied: false,
                    final_status: "",
                    totalDenied: 0,
                    totalRecovered: 0,
                    totalPatientResponsibility: 0,
                    remittances: 0,
                    totalBilled: 0,
                    totalPaid: 0,
                };
            }

            // Add claim to the corresponding lifecycle
            lifecycleMap[lifecycleKey].claims.push(claim);

            // If any claim in the lifecycle is denied, mark the lifecycle as denied
            if (claim.status === 4) {
                lifecycleMap[lifecycleKey].denied = true;
            }
        }

        // Process denied and recovered amounts for each lifecycle
        for (const lifecycle of Object.values(lifecycleMap)) {

            const hasRecoveredClaims = lifecycle.claims.some(
                claim => claim.status === 1 || claim.status === 2
            );

            const allClaimsUnrecovered = lifecycle.claims.every(
                claim => claim.paidAmount === 0 && claim.patientResponsibility === 0 && claim.status === 4
            );
            const latestTransactionDate = Math.max(...lifecycle.claims.map(c => c.transaction_date));

            // Step 2: Filter claims with the latest transaction date
            const latestClaims = lifecycle.claims.filter(c => c.transaction_date === latestTransactionDate);

            // Step 3: Check for claims with status 1, then status 2, then fallback to all remaining latest claims
            let prioritizedClaims = latestClaims.filter(c => c.status === 1);

            if (prioritizedClaims.length === 0) {
                // If no status 1 claims, filter for status 2
                prioritizedClaims = latestClaims.filter(c => c.status === 2);
            }

            if (prioritizedClaims.length === 0) {
                // If no status 1 or status 2 claims, fallback to all latest claims
                prioritizedClaims = latestClaims;
            }


            let totalRecoveredAmount = 0;
            let totalPatientResponsibility = 0;
            let totalDeniedAmount = 0
            let totalBilled = 0
            let totalPaid = 0
            let final_status = ""
            let payerName = ""
            let patient_id = ""

            const uniqueClaimSet = new Set<string>();

            for (const claim of lifecycle.claims) {
                uniqueClaimSet.add(`${claim.transaction_date}-${claim.status}`);
            }

            for (const claim of prioritizedClaims) {
                if (lifecycle.denied) {
                    for (const service of claim.services) {
                        totalRecoveredAmount += service.paidAmount;
                        if (!hasRecoveredClaims && allClaimsUnrecovered) {
                            totalDeniedAmount += service.billedAmount;
                        }

                    }
                }
                totalPaid += claim.paidAmount
                totalPatientResponsibility += claim.patientResponsibility;
                final_status = claim.status.toString()
                payerName = claim.payer_name
                patient_id = claim.patientId || ""
                totalBilled += claim.billedAmount

            }
            lifecycle.totalDenied = totalDeniedAmount
            lifecycle.totalRecovered = totalRecoveredAmount;
            lifecycle.totalPatientResponsibility = totalPatientResponsibility;
            lifecycle.remittances = uniqueClaimSet.size
            lifecycle.totalBilled = totalBilled
            lifecycle.totalPaid = totalPaid
            lifecycle.final_status = final_status
            lifecycle.patientId = patient_id
            lifecycle.payerName = payerName

            allLifecycles = allLifecycles.concat(Object.values(lifecycleMap));
            const { data, error } = await supabase
              .from('lifecycles')
              .insert(lifecycle)
              .select()
            console.log(error)

        }

        // Add the current range lifecycles to the final list

    }
    // Return the list of claim lifecycles
    return allLifecycles;
}

// Function to return lifecycle data as JSON response
export async function getLifeCycles(startDate?: number, endDate?: number, patient_name?: string, payer_name?: string) {
    const defaultStart = 20200101
    const defaultEnd = parseInt(formatDate(new Date()))
    const sixMonthRanges = splitDateRangeBySixMonths(startDate ?? defaultStart, endDate ?? defaultEnd); // Split the date range
    const lifecycles = []

    for (const range of sixMonthRanges) {
        const { data, error } = await supabase
        .rpc('get_lifecycles_v2', {
            startDate: range.startDate,
            endDate: range.endDate,
            patient_name: patient_name ?? null,
            payer_name: payer_name ?? null
        });
        if (error){
            console.log(error)
        }
        lifecycles.push(...data);  // Use spread operator to merge arrays
    }
    // const lifecycles = await buildClaimLifecycles(startDate || defaultStart, endDate || defaultEnd, patient_name);
    return lifecycles
    // return lifecycles;
}


export async function getDeniedLifeCycles(
    startDate?: number,
    endDate?: number,
) {
    const defaultStart = 20220101;
    const defaultEnd = parseInt(formatDate(new Date()));
    const lifecycles = []
    const sixMonthRanges = splitDateRangeBySixMonths(startDate ?? defaultStart, endDate ?? defaultEnd); // Split the date range
    for (const range of sixMonthRanges) {
        const { data, error } = await supabase.rpc("get_lifecycles", {
            startDate: range.startDate,  // Use range startDate
            endDate: range.endDate,      // Use range endDate
        });

        if (error) {
            console.log(error);
            continue;  // Skip this iteration if there's an error
        }
        console.log(data)
        lifecycles.push(...data);  // Use spread operator to merge arrays
    }
    console.log(sixMonthRanges);
    return lifecycles;
}

export async function getFilteredLifecycles(sortColumn: string, sortOrder: string, offset: number, startDate?: number, endDate?: number, patient_name?: string, denied_status?: boolean, payers?: string[], startTransactionDate?: number, endTransactionDate?: number, denialReasons?: string[], remarkCodes?: string[]) {
    // Call the function using rpc()
    const { data, error } = await supabase
        .rpc('get_filtered_records', {
            primarySortColumn: sortColumn,
            sortOrder: sortOrder,
            pageNumber: offset,
            startDate: startDate ?? null,
            endDate: endDate ?? null,
            patientInputName: patient_name ?? null,
            deniedStatus: denied_status === true ? true : null,
            inputPayerName: payers ? (payers.length > 0 ? payers : null) : null,
            startTransactionDate: startTransactionDate ?? null,
            endTransactionDate: endTransactionDate ?? null,
            adjustmentReasonCodes: denialReasons ? (denialReasons.length > 0 ? denialReasons : null) : null,
            remarkCodes: remarkCodes ? (remarkCodes.length > 0 ? remarkCodes : null) : null,

        });
        if (error){
            console.log(error)
        }
    return data
}

export const groupClaimsByTransactionDate = (claims: Claim[]) => {
    return claims.reduce((groupedClaims, claim) => {
        const { transaction_date, status } = claim;
        const key = `${transaction_date}-${status}`; // Group by both transaction date and status

        if (!groupedClaims[key]) {
            groupedClaims[key] = [];
        }

        groupedClaims[key].push(claim);
        return groupedClaims;
    }, {} as { [key: string]: Claim[] });
};