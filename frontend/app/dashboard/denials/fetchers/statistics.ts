import { ClaimLifecycle, DateRange, RemarkDetails, AdjustmentSummary, PayerAdjustmentSummary } from "@/constants/types";
import { outpatientRemarkMappings } from "@/constants/mappings";
import { getLifeCycles } from "./functions";
import { formatDate, findRange, parseServiceDate, formatRange } from "@/lib/dateUtils";
const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;


export async function fetchDenialsData(dateRange: DateRange) {
    // Fetch the data server-side
    let data: ClaimLifecycle[] = [];
    let monthData: ClaimLifecycle[] = [];
    try {
        console.log("Got here in fetchDenialsData...")
        const aggregatedData = await aggregate(dateRange);
        data = aggregatedData;
    } catch (error) {
        console.error("Error fetching data:", error);
    }

    return { data };

}

/**
 * Aggregates lifecycle data for a given date range and optional patient name.
 * @param dateRange - The date range to aggregate data for.
 * @param patientName - Optional patient name to filter the data.
 * @returns Promise resolving to aggregated lifecycle data.
 */
export const aggregate = async (dateRange: DateRange, patientName?: string) => {
    const formattedStartDate = parseInt(formatDate(dateRange.from ?? new Date()), 10);
    const formattedEndDate = parseInt(formatDate(dateRange.to ?? new Date()), 10);
    return await getLifeCycles(formattedStartDate, formattedEndDate, patientName);
};

export const sumDenied = (
    lifecycles: ClaimLifecycle[],
    startDate: Date,
    endDate: Date
) => {
    const timeUnit = findRange(startDate, endDate); // Determine time unit (daily, weekly, monthly, yearly)
    const aggregates: { [key: string]: number } = {}; // JSON object to store aggregates

    lifecycles.forEach((lifecycle) => {
        const serviceDate = parseServiceDate(lifecycle.serviceDate); // Convert the string to a Date object

        // Ensure the service date is within the start and end date
        if (serviceDate >= startDate && serviceDate <= endDate) {
            // Filter out lifecycles with any claims having status 1 or 2
            // Only proceed if there are no recovered claims and all claims are unrecovered
            const deniedAmount = lifecycle.totalDenied;

            if (timeUnit === "daily") {
                // Use the specific date as the key
                const dayKey = serviceDate.toLocaleDateString(); // e.g., '8/21/2024'
                aggregates[dayKey] = (aggregates[dayKey] || 0) + deniedAmount;
            } else if (timeUnit === "weekly") {
                // Calculate the start and end of the week
                const startOfWeek = new Date(serviceDate);
                startOfWeek.setDate(
                    serviceDate.getDate() - serviceDate.getDay()
                ); // Get the first day of the week (Sunday)
                const endOfWeek = new Date(startOfWeek);
                endOfWeek.setDate(startOfWeek.getDate() + 6); // Get the last day of the week (Saturday)
                const weekKey = formatRange(startOfWeek, endOfWeek); // Format the week range
                aggregates[weekKey] = (aggregates[weekKey] || 0) + deniedAmount;
            } else if (timeUnit === "monthly") {
                // Use the month as the key
                const monthKey = serviceDate.toLocaleString("default", {
                    month: "long",
                }); // e.g., 'August'
                aggregates[monthKey] =
                    (aggregates[monthKey] || 0) + deniedAmount;
            } else if (timeUnit === "yearly") {
                // Use the year as the key
                const yearKey = serviceDate.getFullYear().toString(); // e.g., '2024'
                aggregates[yearKey] = (aggregates[yearKey] || 0) + deniedAmount;
            }
        }
    });
    // Now sort the aggregated results by date depending on the time unit
    const sortedAggregates = Object.keys(aggregates)
        .sort((a, b) => {
            if (timeUnit === "daily") {
                return new Date(a).getTime() - new Date(b).getTime();
            } else if (timeUnit === "monthly") {
                // Assuming 'a' and 'b' are in a format like 'YYYY-MM' or 'YYYY-MonthName'
                const dateA = new Date(a);
                const dateB = new Date(b);
                return dateA.getTime() - dateB.getTime();
            } else if (timeUnit === "yearly") {
                return parseInt(a) - parseInt(b);
            }
            // Default to sorting alphabetically if other cases are not relevant
            return a.localeCompare(b);
        })
        .reduce((result, key) => {
            result[key] = aggregates[key];
            return result;
        }, {} as { [key: string]: number });
    return sortedAggregates;
};



import { OldClaimLifecycle } from "./temp-types";
export const calculateAdjustmentSummary = (
    lifecycles: ClaimLifecycle[]
): { [adjustmentCode: string]: AdjustmentSummary } => {
    const adjustmentSummary: { [adjustmentCode: string]: AdjustmentSummary } = {};

    lifecycles.forEach((lifecycle) => {
        const hasRecoveredClaims = lifecycle.claims.some(
            (claim) => claim.status === 1 || claim.status === 2
        );

        const allClaimsUnrecovered = lifecycle.claims.every(
            (claim) =>
                claim.paidAmount === 0 &&
                claim.patientResponsibility === 0 &&
                claim.status === 4
        );

        if (!hasRecoveredClaims && allClaimsUnrecovered) {
            const latestTransactionDate = Math.max(
                ...lifecycle.claims.map((c) => c.transaction_date)
            );
            const latestClaims = lifecycle.claims.filter(
                (c) => c.transaction_date === latestTransactionDate
            );

            latestClaims.forEach((claim) => {
                const seenAdjustmentsInClaim = new Set<string>();

                claim.services.forEach((service) => {
                    if (service.adjustments) {
                        let adjustmentsArray: Array<{ group_code: string; reason_code: string; adjustment_amount: number }>;

                        if (typeof service.adjustments === "string") {
                            try {
                                adjustmentsArray = JSON.parse(
                                    service.adjustments
                                );
                            } catch (error) {
                                console.error(
                                    "Failed to parse service.adjustments string:",
                                    error
                                );
                                adjustmentsArray = [];
                            }
                        } else if (Array.isArray(service.adjustments)) {
                            adjustmentsArray = service.adjustments;
                        } else if (typeof service.adjustments === "object") {
                            adjustmentsArray = [service.adjustments];
                        } else {
                            console.log(
                                "Unexpected type for service.adjustments:",
                                typeof service.adjustments
                            );
                            adjustmentsArray = [];
                        }

                        adjustmentsArray.forEach((adjustment) => {
                            const adjustmentKey = `${adjustment.group_code}-${adjustment.reason_code}`;

                            if (!seenAdjustmentsInClaim.has(adjustmentKey)) {
                                seenAdjustmentsInClaim.add(adjustmentKey);

                                if (!adjustmentSummary[adjustmentKey]) {
                                    adjustmentSummary[adjustmentKey] = {
                                        count: 1,
                                        totalDeniedAmount: adjustment.adjustment_amount,
                                        remarkMap: {} // Initialize remarkMap
                                    };
                                } else {
                                    adjustmentSummary[adjustmentKey].count += 1;
                                    adjustmentSummary[adjustmentKey].totalDeniedAmount += adjustment.adjustment_amount;
                                }
                            } else {
                                adjustmentSummary[adjustmentKey].totalDeniedAmount += adjustment.adjustment_amount;
                            }

                            // Process remarks for each adjustment
                            service.remarks.forEach((remark) => {
                                if (!adjustmentSummary[adjustmentKey].remarkMap[remark.remark_code]) {
                                    adjustmentSummary[adjustmentKey].remarkMap[remark.remark_code] = {
                                        count: 1,
                                        description: outpatientRemarkMappings[remark.remark_code] || "Description not found"
                                    };
                                } else {
                                    adjustmentSummary[adjustmentKey].remarkMap[remark.remark_code].count += 1;
                                }
                            });
                        });
                    }
                });
            });
        }
    });

    return adjustmentSummary;
};

export function calculateGrossUnrecovered(lifecycles: ClaimLifecycle[]): {
    [payerName: string]: number;
} {
    const unrecoveredMap: { [payerName: string]: number } = {};

    lifecycles.forEach((lifecycle) => {
        // Filter out lifecycles that have been recovered (status 1 or 2 claims or any payment made)
        const hasRecoveredClaims = lifecycle.claims.some(
            (claim) => claim.status === 1 || claim.status === 2
        );

        const allClaimsUnrecovered = lifecycle.claims.every(
            (claim) =>
                claim.paidAmount === 0 &&
                claim.patientResponsibility === 0 &&
                claim.status === 4
        );

        // Only proceed if no claims have been recovered and all claims are unrecovered
        if (!hasRecoveredClaims && allClaimsUnrecovered && lifecycle.denied) {
            let totalBilled = 0;
            let totalRecovered = 0;
            let payerName = "Unknown Payer";

            const latestTransactionDate = Math.max(
                ...lifecycle.claims.map((c) => c.transaction_date)
            );
            const latestClaims = lifecycle.claims.filter(
                (c) => c.transaction_date === latestTransactionDate
            );

            // Track unique service lines (by procedureCode + billedAmount)

            // Iterate over all claims in the lifecycle
            latestClaims.forEach((claim) => {
                // Iterate over each service in the claim
                claim.services.forEach((service) => {
                    // Only process unique service lines

                    // Accumulate billed and recovered amounts
                    totalBilled += service.billedAmount;
                    totalRecovered += service.paidAmount;

                    // Use the payer name from the claim
                    payerName = claim.payer_name;
                });
            });

            if (totalBilled > 0) {
                const grossUnrecovered = totalBilled - totalRecovered;

                if (unrecoveredMap[payerName]) {
                    unrecoveredMap[payerName] += grossUnrecovered;
                } else {
                    unrecoveredMap[payerName] = grossUnrecovered;
                }
            }
        }
    });

    return unrecoveredMap;
}

export function calculateInitialGrossDeniedByCategory(
    lifecycles: ClaimLifecycle[]
): {
    [adjustmentCode: string]: { serviceDate: number; deniedAmount: number }[];
} {
    // Initialize a structure to hold total denied amounts by year, adjustment code, and month
    const grossDenied: {
        [adjustmentCode: string]: {
            serviceDate: number;
            deniedAmount: number;
        }[];
    } = {};

    // Iterate over each lifecycle
    lifecycles.forEach((lifecycle) => {
        const serviceDate = lifecycle.serviceDate;
        const totalDenied = lifecycle.totalDenied;
        // Check if the lifecycle has been denied
        if (lifecycle.denied) {
            const earliestTransactionDate = Math.min(
                ...lifecycle.claims.map((c) => c.transaction_date)
            );
            const earliestClaims = lifecycle.claims.filter(
                (c) => c.transaction_date === earliestTransactionDate
            );

            earliestClaims.forEach((claim) => {
                claim.services.forEach((service) => {
                    if (service.adjustments) {

                        let adjustmentsArray: Array<{ group_code: string; reason_code: string; adjustment_amount: number }>;

                        if (typeof service.adjustments === "string") {
                            try {
                                adjustmentsArray = JSON.parse(
                                    service.adjustments
                                );
                            } catch (error) {
                                console.error(
                                    "Failed to parse service.adjustments string:",
                                    error
                                );
                                adjustmentsArray = [];
                            }
                        } else if (Array.isArray(service.adjustments)) {
                            adjustmentsArray = service.adjustments;
                        } else if (typeof service.adjustments === "object") {
                            adjustmentsArray = [service.adjustments];
                        } else {
                            console.log(
                                "Unexpected type for service.adjustments:",
                                typeof service.adjustments
                            );
                            adjustmentsArray = [];
                        }

                        adjustmentsArray.forEach((adjustment) => {
                            const adjustmentKey = `${adjustment.group_code}-${adjustment.reason_code}`;

                            // Ensure there's an entry for this year, adjustment code, and month
                            if (!grossDenied[adjustmentKey]) {
                                grossDenied[adjustmentKey] = [];
                            }
                            // Add the total denied amount from the lifecycle to this adjustment code for the year-month
                            grossDenied[adjustmentKey].push({
                                serviceDate: serviceDate,
                                deniedAmount: totalDenied,
                            });
                        });
                    }
                });
            });
        }
    });
    // Filter out adjustment codes that have less than $5,000 in total for the year
    console.log(grossDenied)
    return grossDenied;
}
export function calculateMonthlyRecoveryRates(lifecycles: ClaimLifecycle[]): {
    [year: string]: { [month: string]: string };
} {
    // Initialize a structure to hold total denied and recovered claims by year and month
    const recoveryRates: {
        [year: string]: {
            [month: string]: { denied: number; recovered: number };
        };
    } = {};

    // Helper function to format a date as month string (e.g., 'January')
    function getMonthString(date: Date): string {
        return date.toLocaleString("default", { month: "long" });
    }

    // Iterate over each lifecycle
    lifecycles.forEach((lifecycle) => {
        // Check if the lifecycle has been denied
        if (lifecycle.denied) {
            const serviceDate = parseServiceDate(lifecycle.serviceDate); // Assuming serviceDate is in YYYYMMDD format
            const year = serviceDate.getFullYear().toString(); // Get the year of the service date
            const month = getMonthString(serviceDate); // Get the month of the service date

            // Ensure there's an entry for this year and month
            if (!recoveryRates[year]) {
                recoveryRates[year] = {};
            }
            if (!recoveryRates[year][month]) {
                recoveryRates[year][month] = { denied: 0, recovered: 0 }; // Initialize counts
            }

            // Increment the total denied claims
            recoveryRates[year][month].denied += 1; // Count denied claims

            // Increment the total recovered claims if applicable
            if (lifecycle.totalRecovered > 0) {
                recoveryRates[year][month].recovered += 1; // Count recovered claims
            }
        }
    });

    // Convert recovery counts to percentages
    const formattedOutput: { [year: string]: { [month: string]: string } } = {};
    for (const year in recoveryRates) {
        formattedOutput[year] = {};
        for (const month in recoveryRates[year]) {
            const { denied, recovered } = recoveryRates[year][month];
            const recoveryRate = denied > 0 ? (recovered / denied) * 100 : 0; // Calculate recovery rate
            // Format as a percentage string
            formattedOutput[year][month] = `${recoveryRate.toFixed(2)}%`;
        }
    }

    return formattedOutput;
}

export function getInitialDenialRate(lifecycles: ClaimLifecycle[]) {
    const totalLifecycles = lifecycles.length;
    const deniedLifecycles = lifecycles.filter(
        (lifecycle) => lifecycle.denied
    ).length;

    // Calculate denial rate
    const passRate =
        totalLifecycles > 0
            ? (1 - deniedLifecycles / totalLifecycles) * 100
            : 0;

    return passRate.toFixed(2) + "%"; // Return the rate as a percentage string
}

export const getTotalDenied = (lifecycles: ClaimLifecycle[]): number => {
    let totalDeniedAmount = 0; // Initialize total denied amount

    lifecycles.forEach((lifecycle) => {
        // Check if the lifecycle has any recovered claims
        const hasRecoveredClaims = lifecycle.claims.some(
            (claim) => claim.status === 1 || claim.status === 2
        );

        // If there are no recovered claims, check if all claims are unrecovered
        const allClaimsUnrecovered = lifecycle.claims.every(
            (claim) =>
                claim.paidAmount === 0 && claim.patientResponsibility === 0
        );

        // Only proceed if there are no recovered claims and all claims are unrecovered
        if (!hasRecoveredClaims && allClaimsUnrecovered) {
            totalDeniedAmount += lifecycle.totalDenied; // Add to total denied amount
        }
    });

    return totalDeniedAmount; // Return the total denied amount
};

export function getRecoveryRate(lifecycles: ClaimLifecycle[]): string {
    let totalDenied = 0; // Count of total denied claims
    let totalRecovered = 0; // Count of total claims that were recovered

    // Iterate over each lifecycle to accumulate totals
    lifecycles.forEach((lifecycle) => {
        if (lifecycle.denied) {
            // Only consider denied claims
            totalDenied += 1; // Increment the denied count

            // Increment the recovered count if the claim was recovered
            if (lifecycle.totalRecovered > 0) {
                totalRecovered += 1; // Increment the recovered count
            }
        }
    });

    // Calculate and return the recovery percentage
    const recoveryRate =
        totalDenied > 0 ? (totalRecovered / totalDenied) * 100 : 0; // Avoid division by zero
    return `${recoveryRate.toFixed(2)}%`; // Return formatted percentage
}

/**
 * Calculates the initial gross denied amount for all lifecycles.
 * @param lifecycles - Array of claim lifecycles.
 * @returns The total gross denied amount.
 */
export function getInitialGrossDenied(lifecycles: ClaimLifecycle[]): number {
    return lifecycles.reduce((total, lifecycle) => {
        if (lifecycle.denied) {
            const earliestTransactionDate = Math.min(...lifecycle.claims.map(c => c.transaction_date));
            const earliestClaims = lifecycle.claims.filter(c => c.transaction_date === earliestTransactionDate);

            return total + earliestClaims.reduce((claimTotal, claim) =>
                claimTotal + claim.services.reduce((serviceTotal, service) =>
                    serviceTotal + service.billedAmount, 0), 0);
        }
        return total;
    }, 0);
}


export const calculatePayerAdjustmentSummary = (lifecycles: ClaimLifecycle[]): PayerAdjustmentSummary => {
    const payerAdjustmentSummary: PayerAdjustmentSummary = {};

    lifecycles.forEach((lifecycle) => {
        const hasRecoveredClaims = lifecycle.claims.some(
            (claim) => claim.status === 1 || claim.status === 2
        );

        const allClaimsUnrecovered = lifecycle.claims.every(
            (claim) =>
                claim.paidAmount === 0 &&
                claim.patientResponsibility === 0 &&
                claim.status === 4
        );

        if (lifecycle.denied) {
            lifecycle.claims
                .filter((claim) => claim.status === 4) // Filter claims with status 4
                .forEach((claim) => {
                    const payerName = claim.payer_name.toLowerCase();
                    if (!payerAdjustmentSummary[payerName]) {
                        payerAdjustmentSummary[payerName] = [];
                    }

                    const seenAdjustmentsInClaim = new Set<string>();

                    claim.services.forEach((service) => {
                        if (service.adjustments) {
                            let adjustmentsArray: Array<{ group_code: string; reason_code: string; adjustment_amount: number }>;

                            if (typeof service.adjustments === "string") {
                                try {
                                    adjustmentsArray = JSON.parse(service.adjustments);
                                } catch (error) {
                                    console.error("Failed to parse service.adjustments string:", error);
                                    adjustmentsArray = [];
                                }
                            } else if (Array.isArray(service.adjustments)) {
                                adjustmentsArray = service.adjustments;
                            } else if (typeof service.adjustments === "object") {
                                adjustmentsArray = [service.adjustments];
                            } else {
                                console.log("Unexpected type for service.adjustments:", typeof service.adjustments);
                                adjustmentsArray = [];
                            }

                            adjustmentsArray.forEach((adjustment) => {
                                const adjustmentCode = `${adjustment.group_code}-${adjustment.reason_code}`;

                                // Check if remarks are present; if not, use an empty string
                                const remarks = service.remarks && service.remarks.length > 0 ? service.remarks : [{ remark_code: "" }];

                                remarks.forEach((remark) => {
                                    const remarkCode = remark.remark_code;
                                    const uniqueKey = `${adjustmentCode}-${remarkCode}`;

                                    if (!seenAdjustmentsInClaim.has(uniqueKey)) {
                                        seenAdjustmentsInClaim.add(uniqueKey);

                                        const existingEntry = payerAdjustmentSummary[payerName].find(
                                            (entry) => entry.adjustmentCode === adjustmentCode && entry.remarkCode === remarkCode
                                        );
                                        if (existingEntry) {
                                            existingEntry.count += 1;
                                            if (hasRecoveredClaims) {
                                                existingEntry.recovered += 1;
                                            }
                                        } else {
                                            payerAdjustmentSummary[payerName].push({
                                                adjustmentCode,
                                                remarkCode,
                                                count: 1,
                                                recovered: hasRecoveredClaims ? 1 : 0,
                                            });
                                        }

                                    }
                                });
                            });
                        }
                    });
                });
        }
    });

    return payerAdjustmentSummary;
};
