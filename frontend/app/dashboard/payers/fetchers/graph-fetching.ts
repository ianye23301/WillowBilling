import { createClient } from "@/utils/supabase/server";
import { fetchPayers } from "@/functions/payers";
// We'll be calling a list of APIs to port the data down the Payers tab. 


/**
 * Fetches payer mix information for all payers.
 * 
 * @returns {Promise<Array<{payer_name: string, total_billed: number, total_paid: number, line_items: number}>>}
 * An array of objects containing payer mix information for each payer.
 */
interface PayerMixInformation {
    payer_name: string;
    total_billed: number;
    total_paid: number;
    line_items: number;
}
export async function fetchPayerMixInformation(): Promise<PayerMixInformation[]> {
    // Initialize Supabase client
    const supabase = createClient()

    // Fetch all unique payers
    const payers = await fetchPayers()

    // Fetch billed amount and paid amount for each payer
    const payerTotals = await Promise.all(
        payers.map(async (payer_name) => {
            // Fetch all data from 'ra' table for the payer
            let { data: allData, error } = await supabase
                .from("ra")
                .select("billed_amount, paid_amount")
                .eq("payer_name", payer_name);

            // Fetch all service line data
            let { data: allServiceLineData, error: serviceLineError } = await supabase
                .from("ra_service_lines")
                .select("*")
                .eq("payer_name", payer_name);

            // Handle errors in fetching data
            if (error) {
                console.error(`Error fetching amounts for ${payer_name}:`, error);
                return { payer_name, total_billed: 0, total_paid: 0, line_items: 0 };
            }

            if (serviceLineError) {
                console.error(`Error fetching service line data for ${payer_name}:`, serviceLineError);
            }

            // Calculate total billed and paid amounts
            const total_billed = Number(allData?.reduce((sum, { billed_amount }) => sum + (billed_amount || 0), 0).toFixed(2)) || 0;
            const total_paid = Number(allData?.reduce((sum, { paid_amount }) => sum + (paid_amount || 0), 0).toFixed(2)) || 0;
            
            // Get the count of service line items
            const line_items = allServiceLineData ? allServiceLineData.length : 0;

            // Return payer information
            return { payer_name, total_billed, total_paid, line_items };
        })
    );

    // Return the payerTotals without ranking
    return payerTotals
}






