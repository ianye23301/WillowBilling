import { createClient } from "@/utils/supabase/server";
import { fetchPayers } from "@/functions/payers";
import { RAData, LifecyclesData } from "@/constants/archive/deprecated-supabase-types";
import { fetchRAData, fetchLifecycleData } from "@/lib/supabase/fetch";

// This interface is imported from the columns.tsx file in the table definition
interface PayerStats { 
    payer_name: string; 
    gross_collection_rate: number; 
    initial_denial_rate: number;
    time_to_pay: number;
    denial_recovery_rate: number; 
    remit_volume: number; 
}
/**
 * Fetches payer table data for a given date range and payers.
 * 
 * @param {Object} params - The parameters for the query.
 * @param {Date} params.dateFrom - The start date of the range.
 * @param {Date} params.dateTo - The end date of the range.
 * @param {string[]} params.payers - The payers to filter by.
 * @returns {Promise<PayerStats[]>} A promise that resolves to an array of PayerStats objects.
 */
export async function fetchPayerTableData( { dateFrom, dateTo, payers }: { dateFrom: Date, dateTo: Date, payers: string[] }): Promise<PayerStats[]> { 
    const supabase = createClient(); 

    const raData = await fetchRAData(dateFrom, dateTo, payers)
    const lifecycleData = await fetchLifecycleData(dateFrom, dateTo, payers)

    let allPayers; 
    if (payers.length === 0) { 
        allPayers = await fetchPayers()
    }
    else { 
        allPayers = payers
    }

    const payerStats = await Promise.all(allPayers.map(async (payer) => { 
        const individualPayerRAData = raData.filter((item) => item.payer_name === payer)
        const individualPayerLifecycleData = lifecycleData.filter((item) => item.payerName === payer)

        const gross_collection_rate = await calculateGrossCollectionRateOnePayer(individualPayerRAData)
        const initial_denial_rate = await calculateInitialDenialRateOnePayer(individualPayerLifecycleData)
        const denial_recovery_rate = await calculateDenialRecoveryRateOnePayer(individualPayerLifecycleData)
        const time_to_pay = await calculateTimeToPayOnePayer(individualPayerRAData)
        const remit_volume = await calculateRemitVolumeOnePayer(individualPayerRAData)

        return { payer_name: payer, gross_collection_rate, initial_denial_rate, denial_recovery_rate, time_to_pay, remit_volume }
    }))
    return payerStats
}


/**
 * Calculates the average time to pay for a single payer based on pre-filtered RA data.
 * 
 * @param individualPayerRAData - An array of RAData objects for a single payer, pre-filtered for a specific date range.
 * @returns A Promise that resolves to the average time to pay in days, rounded to two decimal places.
 * 
 * @remarks
 * This function assumes that the input data:
 * 1. Is already filtered for the desired date range.
 * 2. Contains information for only one payer.
 * 3. Has 'transaction_date' and 'service_date' fields in YYYYMMDD format.
 * 
 * The calculation excludes any negative or zero day differences between transaction and service dates.
 * If no valid time-to-pay values are found, the function returns 0.
 */
export async function calculateTimeToPayOnePayer(individualPayerRAData: RAData[]): Promise<number> { 
        // Helper function to parse dates in YYYYMMDD format
        const parseDate = (dateNumber: number) => {
            const year = Math.floor(dateNumber / 10000);
            const month = Math.floor((dateNumber % 10000) / 100) - 1; // JS months are 0-indexed
            const day = dateNumber % 100;
            return new Date(year, month, day);
        };

    
        const timeToPay = individualPayerRAData.map(({ transaction_date, service_date }) => {
            const transactionDate = parseDate(transaction_date);
            const serviceDate = parseDate(service_date);
            return (transactionDate.getTime() - serviceDate.getTime()) / (1000 * 60 * 60 * 24); // Convert to days
        }).filter(days => days > 0); // Filter out any negative or zero values
    
        const averageTimeToPay = timeToPay.length > 0 ? timeToPay.reduce((sum, time) => sum + time, 0) / timeToPay.length : 0;
    
        return Number(averageTimeToPay.toFixed(2))
}


/**
 * Calculates the gross collection rate for a single payer based on pre-filtered RA data.
 * 
 * @param individualPayerRAData - An array of RAData objects for a single payer, pre-filtered as needed.
 * @returns A Promise that resolves to the gross collection rate as a percentage, rounded to two decimal places.
 * 
 * @remarks
 * This function assumes that the input data:
 * 1. Contains information for only one payer.
 * 2. Has 'billed_amount' and 'paid_amount' fields.
 * 
 * The gross collection rate is calculated as: (total paid amount / total billed amount) * 100
 * 
 * Notes:
 * - If a billed_amount or paid_amount is undefined, it's treated as 0.
 * - If the total billed amount is 0, the function returns 0 to avoid division by zero.
 * - The result is rounded to two decimal places.
 */
export async function calculateGrossCollectionRateOnePayer(individualPayerRAData: RAData[]): Promise<number> { 
    const total_billed = individualPayerRAData.reduce((sum, { billed_amount }) => sum + (billed_amount || 0), 0);
    const total_paid = individualPayerRAData.reduce((sum, { paid_amount }) => sum + (paid_amount || 0), 0);

    const gross_collection_rate = total_billed > 0 ? (total_paid / total_billed) * 100 : 0;

    return Number(gross_collection_rate.toFixed(2))
}


/**
 * Calculates the initial denial rate for a single payer based on pre-filtered lifecycle data (by payer and date).
 * 
 * @param individualPayerLifecycleData - An array of LifecyclesData objects for a single payer, pre-filtered as needed.
 * @returns A Promise that resolves to the initial denial rate as a percentage, meaning that its been multiplied by 100. 
 */
export async function calculateInitialDenialRateOnePayer(individualPayerLifecycleData: LifecyclesData[]): Promise<number> { 

    const totalClaims = individualPayerLifecycleData.length 

    const totalDeniedClaims = individualPayerLifecycleData.reduce((acc, curr) => { 
        if (curr.claims[0].status === 4) {
            return acc + 1
        }
        return acc
    }, 0)

    return Number(((totalDeniedClaims / totalClaims) * 100).toFixed(2))
}

/**
 * Calculates the remit volume for a single payer based on pre-filtered RA data.
 * 
 * @param individualPayerRAData - An array of RAData objects for a single payer, pre-filtered as needed.
 * @returns A Promise that resolves to the remit volume as a number.
 */
export async function calculateRemitVolumeOnePayer(individualPayerRAData: RAData[]): Promise<number> { 
    return individualPayerRAData.length
}



/**
 * Calculates the denial recovery rate for a single payer based on pre-filtered lifecycle data (by payer and date).
 * Logic is that if a claim is denied (at any point), and then later paid (by looking at the paidAmount), it is considered recovered. 
 * 
 * @param individualPayerLifecycleData - An array of LifecyclesData objects for a single payer, pre-filtered as needed.
 * @returns A Promise that resolves to the initial denial rate as a percentage, meaning that its been multiplied by 100. 
 */
export async function calculateDenialRecoveryRateOnePayer(individualPayerLifecycleData: LifecyclesData[]): Promise<number> { 

    const deniedClaims = individualPayerLifecycleData.filter(lifecycle => lifecycle.claims.some(claim => claim.status === 4));
    const recoveredClaims = deniedClaims.filter(lifecycle => 
        lifecycle.claims.some(claim => claim.status !== 4 && claim.paidAmount > 0)
    );

    const denialRecoveryRate = deniedClaims.length > 0 
        ? (recoveredClaims.length / deniedClaims.length) * 100 
        : 0;

    return Number(denialRecoveryRate.toFixed(2));
}


