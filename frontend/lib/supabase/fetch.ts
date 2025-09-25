import { createClient } from "@/utils/supabase/server";
import { RAData, ClaimsData } from "@/constants/archive/deprecated-supabase-types";
import { date2YYYYMMDD } from "@/lib/dateUtils";
import { ClaimLifecycle } from "@/constants/types";
import { LifecyclesData } from "@/constants/archive/deprecated-supabase-types";

/**
 * Fetches RA data for the given date range and payers
 * @param from - Start date
 * @param to - End date
 * @param payers - Array of payer names
 * @returns Promise<RAData[]>
 */
export const fetchRAData = async (from: Date, to: Date, payers: string[]): Promise<RAData[]> => {
    const supabase = createClient();
    const startDate = date2YYYYMMDD(from);
    const endDate = date2YYYYMMDD(to);
  
    let query = supabase
      .from("ra")
      .select("*")
      .gte("transaction_date", startDate)
      .lte("transaction_date", endDate);
  
    if (payers.length > 0) {
      query = query.in("payer_name", payers);
    }
  
    const { data, error } = await query;
  
    if (error) {
      throw new Error(`Error fetching RA data: ${error.message}`);
    }
  
    return data as RAData[];
  };
  

export const fetchClaimData = async (from: Date, to: Date, payers: string[]): Promise<ClaimsData[]> => { 
  const supabase = createClient();
  const startDate = date2YYYYMMDD(from);
  const endDate = date2YYYYMMDD(to);

  let query = supabase
    .from("ra")
    .select("*")
    .gte("transaction_date", startDate)
    .lte("transaction_date", endDate);

  if (payers.length > 0) {
    query = query.in("insurer", payers);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Error fetching RA data: ${error.message}`);
  }

  return data as unknown as ClaimsData[];
};


export const fetchLifecycleData = async (from: Date, to: Date, payers: string[]): Promise<LifecyclesData[]> => {
  const supabase = createClient();
  const startDate = date2YYYYMMDD(from);
  const endDate = date2YYYYMMDD(to);

  let query = supabase
    .from("lifecycles_v4")
    .select("*")
    .gte("serviceDate", startDate)
    .lte("serviceDate", endDate);

  if (payers.length > 0) {
    query = query.in("payerName", payers);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Error fetching lifecycle data: ${error.message}`);
  }

  return data as unknown as LifecyclesData[];
}