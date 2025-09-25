import { fetchRAData } from "@/lib/supabase/fetch";
import { RAData } from "@/constants/archive/deprecated-supabase-types";

interface ClaimData {
    date: string;
    claimsSubmitted: number;
}




export async function fetchClaimsSubmittedData(dateFrom: Date, dateTo: Date, payers: string[]): Promise<ClaimData[]> {    
    const raData = await fetchRAData(dateFrom, dateTo, payers);
    
    // Group claims by date and count them
    const claimsByDate = raData.reduce((acc: { [key: string]: number }, claim: RAData) => {
        // Format the date as YYYY-MM-DD
        const date = `${claim.service_date.toString().slice(0, 4)}-${claim.service_date.toString().slice(4, 6)}-${claim.service_date.toString().slice(6, 8)}`;
        acc[date] = (acc[date] || 0) + 1;
        return acc;
    }, {});

    // Convert to ClaimData array
    const claimData: ClaimData[] = Object.entries(claimsByDate).map(([date, count]) => ({
        date,
        claimsSubmitted: count
    }));

    // Sort by date
    claimData.sort((a, b) => a.date.localeCompare(b.date));

    return claimData;
}


interface PayerDenialData {
    payer: string;
    deniedClaims: number;
    varianceFromAverage: number;
  }
  
export async function fetchPayersAndDenials(dateFrom: Date, dateTo: Date, payers: string[]): Promise<any> {
    const raData = await fetchRAData(dateFrom, dateTo, payers);

    const payerDenials = raData.reduce((acc: { [key: string]: number }, claim: RAData) => { 
        if (claim.status === 4) { 
            acc[claim.payer_name] = (acc[claim.payer_name] || 0) + 1
        }
        return acc;
    }, {})

    console.log(payerDenials) 

    return payerDenials;
    // // Calculate total denied claims and average
    // const totalDeniedClaims = Object.values(payerDenials).reduce((sum, count) => sum + count, 0);
    // const averageDeniedClaims = totalDeniedClaims / Object.keys(payerDenials).length;
  
    // // Calculate variance from average for each payer
    // const payerDenialData: PayerDenialData[] = Object.entries(payerDenials).map(([payer, deniedClaims]) => ({
    //   payer,
    //   deniedClaims,
    //   varianceFromAverage: deniedClaims - averageDeniedClaims
    // }));
  
    // // Sort by number of denied claims (descending)
    // payerDenialData.sort((a, b) => b.deniedClaims - a.deniedClaims);
    
    // return payerDenialData;
}