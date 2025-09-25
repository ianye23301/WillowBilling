interface AdjustmentSummary {
    count: number;
    totalDeniedAmount: number;
}
import { OldClaimLifecycle } from "./temp-types";
import { findRange, parseServiceDate, formatRange } from "@/lib/dateUtils";
import { ClaimLifecycle } from "@/constants/types";

export const calculateAdjustmentSummary = (
    lifecycles: ClaimLifecycle[]
): { [adjustmentCode: string]: AdjustmentSummary } => {
    const adjustmentSummary: { [adjustmentCode: string]: AdjustmentSummary } =
        {};

    // Loop through each lifecycle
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

        // Only proceed if no claims have been recovered and all claims have unrecovered amounts
        if (!hasRecoveredClaims && allClaimsUnrecovered) {
            // Filter claims with status = 4 (denied claims)
            const latestTransactionDate = Math.max(
                ...lifecycle.claims.map((c) => c.transaction_date)
            );
            const latestClaims = lifecycle.claims.filter(
                (c) => c.transaction_date === latestTransactionDate
            );

            latestClaims.forEach((claim) => {
                const seenAdjustmentsInClaim = new Set<string>(); // To track adjustment codes for the current claim

                // Loop through each service in the claim
                claim.services.forEach((service) => {
                    if (service.adjustments) {
                        let adjustmentsArray: Array<{ group_code: string; reason_code: string; adjustment_amount: number }>;

                        if (typeof service.adjustments === 'string') {
                            try {
                                adjustmentsArray = JSON.parse(service.adjustments);
                            } catch (error) {
                                console.error("Failed to parse service.adjustments string:", error);
                                adjustmentsArray = [];
                            }
                        } else if (Array.isArray(service.adjustments)) {
                            adjustmentsArray = service.adjustments;
                        } else if (typeof service.adjustments === 'object') {
                            adjustmentsArray = [service.adjustments];
                        } else {
                            console.log("Unexpected type for service.adjustments:", typeof service.adjustments);
                            adjustmentsArray = [];
                        }

                        adjustmentsArray.forEach((adjustment) => {
                            const adjustmentKey = `${adjustment.group_code}-${adjustment.reason_code}`;

                            // Only count each adjustment code once per claim
                            if (!seenAdjustmentsInClaim.has(adjustmentKey)) {
                                seenAdjustmentsInClaim.add(adjustmentKey); // Mark the adjustment code as seen

                                // Increment count and add denied amount to the total
                                if (!adjustmentSummary[adjustmentKey]) {
                                    adjustmentSummary[adjustmentKey] = {
                                        count: 1,
                                        totalDeniedAmount:
                                            adjustment.adjustment_amount,
                                    };
                                } else {
                                    adjustmentSummary[adjustmentKey].count += 1;
                                    adjustmentSummary[
                                        adjustmentKey
                                    ].totalDeniedAmount +=
                                        adjustment.adjustment_amount;
                                }
                            } else {
                                // If already seen in the claim, just add to the total denied amount (but don't increment count)
                                adjustmentSummary[
                                    adjustmentKey
                                ].totalDeniedAmount += adjustment.adjustment_amount;
                            }
                        });

                    }

                    // Only proceed if the procedure code hasn't been seen in the lifecycle
                    // Loop through each adjustment in the service

                });
            });
        }
    });

    return adjustmentSummary;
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

                        if (typeof service.adjustments === 'string') {
                            try {
                                adjustmentsArray = JSON.parse(service.adjustments);
                            } catch (error) {
                                console.error("Failed to parse service.adjustments string:", error);
                                adjustmentsArray = [];
                            }
                        } else if (Array.isArray(service.adjustments)) {
                            adjustmentsArray = service.adjustments;
                        } else if (typeof service.adjustments === 'object') {
                            adjustmentsArray = [service.adjustments];
                        } else {
                            console.log("Unexpected type for service.adjustments:", typeof service.adjustments);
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

    return grossDenied;
}