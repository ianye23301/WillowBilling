import { createClient as createDatabaseClient } from "@/utils/supabase/database";
import { ClaimLifecycle, Claim, Service } from "@/constants/types";
import { start } from "repl";

// Initialize Supabase client
const supabase = createDatabaseClient();

export const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const day = date.getDate().toString().padStart(2, "0");
    return `${year}${month}${day}`; // YYYYMMDD
};

// Function to split date range into 3-month intervals
function splitDateRangeByThreeMonths(
    startDate: number,
    endDate: number
): { startDate: number; endDate: number }[] {
    const ranges = [];
    let currentStartDate = startDate;

    while (currentStartDate <= endDate) {
        const nextEndDate = currentStartDate + 600; // Increment by 300 to get the next 3 months
        ranges.push({
            startDate: currentStartDate,
            endDate: nextEndDate < endDate ? nextEndDate : endDate,
        });
        currentStartDate = nextEndDate;
    }

    return ranges;
}

// Function to fetch all claims and related services from Supabase for a given date range
async function fetchAllClaimsWithServices(
    startDate: number,
    endDate: number
): Promise<Claim[]> {
    const { data, error } = await supabase.rpc(
        "fetch_claims_with_services_v2",
        { start_date: startDate, end_date: endDate }
    ); // Call the SQL function

    if (error) {
        console.error("Error fetching claims with services:", error);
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
        invoice: claim.clai,
        serviceDate: claim.service_date,
        services: claim.ra_service_lines.map((service: any) => ({
            procedureCode: service.procedure_code,
            billedAmount: service.billed_amount,
            paidAmount: service.paid_amount,
            adjustments: service.adjustments || [],
            remarks: service.remarks || [],
            modifiers: service.modifiers || [],
        })),
    }));
}

// Function to fetch all claims and related services from Supabase for a given date range
async function fetchAllClaimsWithServicesAndPatient(
    startDate: number,
    endDate: number,
    patientName: string
): Promise<Claim[]> {
    const { data, error } = await supabase.rpc(
        "fetch_claims_with_services_by_patient",
        {
            start_date: startDate,
            end_date: endDate,
            patient_input_name: patientName,
        }
    ); // Call the SQL function

    if (error) {
        console.error("Error fetching claims with services:", error);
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
        serviceDate: claim.service_date,
        patientId: claim.patient_id,
        services: claim.ra_service_lines.map((service: any) => ({
            procedureCode: service.procedure_code,
            billedAmount: service.billed_amount,
            deductible: service.deductible,
            copay: service.copay,
            coinsurance: service.coinsurance,
            paidAmount: service.paid_amount,
            adjustments: service.adjustments || [],
            remarks: service.remarks || [],
            modifiers: service.modifiers || [],
        })),
    }));
}

const parseName = (name: string) => {
    const nameArray = name.split(" ");
    return nameArray
        .filter((name) => name !== "None")
        .map(
            (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        ) // Title case conversion
        .join(" ");
};
// Function to build the lifecycle JSON for all claims in the date range
async function buildClaimLifecycles(
    startDate: number,
    endDate: number,
    patientName?: string
): Promise<ClaimLifecycle[]> {
    const threeMonthRanges = splitDateRangeByThreeMonths(startDate, endDate); // Split the date range
    let allLifecycles: ClaimLifecycle[] = []; // Final list to hold all lifecycles

    for (const range of threeMonthRanges) {
        const rangeStartDate = range.startDate; // Start date in YYYYMMDD
        const rangeEndDate = range.endDate; // End date in YYYYMMDD

        // Fetch claims and services for the current 3-month range

        let claims;
        if (patientName) {
            console.log("GOT HERE");
            claims = await fetchAllClaimsWithServicesAndPatient(
                rangeStartDate,
                rangeEndDate,
                patientName
            );
        } else {
            claims = await fetchAllClaimsWithServices(
                rangeStartDate,
                rangeEndDate
            );
        }

        const lifecycleMap: { [key: string]: ClaimLifecycle } = {}; // Store grouped lifecycles

        // Group claims by service date and patient name
        for (const claim of claims) {
            const lifecycleKey = `${claim.serviceDate}-${claim.patient_name}`;

            // Check if lifecycle for this patient and service date exists
            if (!lifecycleMap[lifecycleKey]) {
                lifecycleMap[lifecycleKey] = {
                    serviceDate: claim.serviceDate,
                    patientName: parseName(claim.patient_name),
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
                (claim) => claim.status === 1 || claim.status === 2
            );

            const allClaimsUnrecovered = lifecycle.claims.every(
                (claim) =>
                    claim.paidAmount === 0 &&
                    claim.patientResponsibility === 0 &&
                    claim.status === 4
            );
            const latestTransactionDate = Math.max(
                ...lifecycle.claims.map((c) => c.transaction_date)
            );

            // Step 2: Filter claims with the latest transaction date
            const latestClaims = lifecycle.claims.filter(
                (c) => c.transaction_date === latestTransactionDate
            );

            // Step 3: Check for claims with status 1, then status 2, then fallback to all remaining latest claims
            let prioritizedClaims = latestClaims.filter((c) => c.status === 1);

            if (prioritizedClaims.length === 0) {
                // If no status 1 claims, filter for status 2
                prioritizedClaims = latestClaims.filter((c) => c.status === 2);
            }

            if (prioritizedClaims.length === 0) {
                // If no status 1 or status 2 claims, fallback to all latest claims
                prioritizedClaims = latestClaims;
            }

            let totalRecoveredAmount = 0;
            let totalPatientResponsibility = 0;
            let totalDeniedAmount = 0;
            let totalBilled = 0;
            let totalPaid = 0;
            let final_status = "";
            let payerName = "";
            let patient_id = "";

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
                totalBilled += claim.billedAmount;
                totalPaid += claim.paidAmount;
                totalPatientResponsibility += claim.patientResponsibility;
                final_status = claim.status.toString();
                payerName = claim.payer_name;
                patient_id = claim.patientId || "";
            }
            lifecycle.totalDenied = totalDeniedAmount;
            lifecycle.totalRecovered = totalRecoveredAmount;
            lifecycle.totalPatientResponsibility = totalPatientResponsibility;
            lifecycle.remittances = uniqueClaimSet.size;
            lifecycle.totalBilled = totalBilled;
            lifecycle.totalPaid = totalPaid;
            lifecycle.final_status = final_status;
            lifecycle.patientId = patient_id;
            lifecycle.payerName = payerName;
        }

        // Add the current range lifecycles to the final list
        allLifecycles = allLifecycles.concat(Object.values(lifecycleMap));
    }

    // Return the list of claim lifecycles
    return allLifecycles;
}

// Function to return lifecycle data as JSON response
export async function getLifeCycles(
    startDate?: number,
    endDate?: number,
    patient_name?: string
) {
    const defaultStart = 20220101;
    const defaultEnd = parseInt(formatDate(new Date()));
    const lifecycles = await buildClaimLifecycles(
        startDate || defaultStart,
        endDate || defaultEnd,
        patient_name
    );
    // console.log("GETLIFECYCLES", lifecycles);
    return lifecycles;
}

export async function getLifeCycleByLinker(hashLinker: string) {
    const { data, error } = await supabase
        .from("underpayments_hash")
        .select("service_date, patient_name")
        .eq("linker", hashLinker);

    // console.log("ALL THEM DATA IS: ", data);

    if (error) {
        console.error("Error fetching lifecycle by linker:", error);
        return null;
    }

    const claims = await getLifeCycles(
        data[0].service_date,
        data[0].service_date,
        data[0].patient_name
    );

    // console.log("GETLIFECYCLEBYLINKER", claims);

    return claims[0];
}

export const groupClaimsByTransactionDate = (claims: Claim[]) => {
    return claims.reduce((groupedClaims, claim) => {
        const { transaction_date, status } = claim;
        const key = `${transaction_date}-${status}`;

        if (!groupedClaims[key]) {
            groupedClaims[key] = [];
        }

        groupedClaims[key].push(claim);
        return groupedClaims;
    }, {} as { [key: string]: Claim[] });
};

export async function getUnderpaymentCardData(
    serviceDate: number,
    patientName: string,
    hashLinker: string,
    linker: string
) {
    try {
        // console.log("WE ARE HERE");
        const { data: underpaymentData, error: underpaymentError } =
            await supabase
                .from("underpayments")
                .select("*")
                .eq("linker", linker);

        if (underpaymentError) {
            console.error(
                "Error fetching underpayment card data:",
                underpaymentError
            );
            return null;
        }

        const { data: claimData, error: claimError } = await supabase
            .from("ra")
            .select("*")
            .eq("service_date", serviceDate)
            // .eq("patient_name", patientName)
            .eq("linker", linker);
        if (claimError) {
            console.error("Error fetching claim data:", claimError);
            return null;
        }

        const { data: hashClaimData, error: hashClaimError } = await supabase
            .from("ra")
            .select("*")
            .eq("linker", hashLinker);

        if (hashClaimError) {
            console.error("Error fetching hash claim data:", hashClaimError);
            return null;
        }

        const { data: lifeCycleClaimData, error: lifeCycleClaimError } =
            await supabase
                .from("lifecycles_v4")
                .select("*")
                .eq("patientName", claimData[0]?.patient_name)
                .eq("serviceDate", claimData[0]?.service_date);

        if (lifeCycleClaimError) {
            console.error(
                "Error fetching life cycle claim data:",
                lifeCycleClaimError
            );
            return null;
        }

        const lifeCycleClaim = lifeCycleClaimData[0];

        const { data: hashLifeCycleClaimData, error: hashLifeCycleClaimError } =
            await supabase
                .from("lifecycles_v4")
                .select("*")
                .eq("patientName", hashClaimData[0]?.patient_name)
                .eq("serviceDate", hashClaimData[0]?.service_date);

        if (hashLifeCycleClaimError) {
            console.error(
                "Error fetching hash life cycle claim data:",
                hashLifeCycleClaimError
            );
            return null;
        }

        const hashLifeCycleClaim = hashLifeCycleClaimData[0];

        const chargedAmount = lifeCycleClaim.totalBilled;

        const paidAmount =
            lifeCycleClaim.totalPaid +
            lifeCycleClaim.totalPatientResponsibility;

        const hashPaidAmount =
            hashLifeCycleClaim.totalPaid +
            hashLifeCycleClaim.totalPatientResponsibility;

        const variance = paidAmount - hashPaidAmount;

        const expectedAmount = hashPaidAmount;

        // console.log("underpayment card data", {
        //     chargedAmount,
        //     paidAmount,
        //     variance,
        //     expectedAmount,
        // });
        return {
            chargedAmount,
            paidAmount,
            variance,
            expectedAmount,
        };
    } catch (error) {
        console.error("Error in getUnderpaymentCardData:", error);
        return null; // or return an error object
    }
}

export async function getOtherHashData(hashLinker: string) {
    // First, get the hash_id for the given linker
    const { data: hashData, error: hashError } = await supabase
        .from("underpayments_hash")
        .select("hash_id")
        .eq("linker", hashLinker);

    if (hashError) {
        console.error("Error fetching hash_id:", hashError);
        return null;
    }

    if (!hashData) {
        console.error("No hash_id found for the given linker");
        return null;
    }

    // Then, use the hash_id to fetch all rows with the same hash_id
    const { data: otherHashData, error: otherHashError } = await supabase
        .from("underpayments_hash")
        .select("linker")
        .eq("hash_id", hashData[0].hash_id);

    if (otherHashError) {
        console.error("Error fetching other hash data:", otherHashError);
        return null;
    }

    const otherHashLifecycles = await Promise.all(
        otherHashData.map((hashData) => getLifeCycleByLinker(hashData.linker))
    );

    // Filter out null values and remove duplicates based on patientName and serviceDate
    const uniqueLifecycles = otherHashLifecycles.filter(
        (lifecycle, index, self) =>
            lifecycle !== null &&
            index ===
                self.findIndex(
                    (t) =>
                        t?.patientName === lifecycle.patientName &&
                        t?.serviceDate === lifecycle.serviceDate
                )
    );

    // // Sort the unique lifecycles by serviceDate in descending order
    // uniqueLifecycles.sort((a, b) => b!.serviceDate - a!.serviceDate);

    return uniqueLifecycles.slice(0, 30);
}
