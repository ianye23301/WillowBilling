import { RAWithServiceLine, OldClaimLifecycle } from "./temp-types";
import { ClaimLifecycle } from "@/constants/types";
import { aggregate } from "./statistics";
import { createClient } from "@/utils/supabase/server"
import { formatDate, findRange, parseServiceDate, formatRange } from "@/lib/dateUtils"




/*
  Paginated fetch of lifecycles from Supabase. This gets around the 2MB cache that NextJS implements.
*/
export async function fetchLifecycles(dateFrom: Date, dateTo: Date, payers: string[]): Promise<ClaimLifecycle[]> {
  const pageSize = 500; // Adjust based on your data size
  let allData: ClaimLifecycle[] = [];
  let page = 0;
  let hasMore = true;
  const supabase = createClient();

  while (hasMore) {
    const query = supabase
      .from('lifecycles_v4')
      .select('*')
      .gte('serviceDate', formatDate(dateFrom))
      .lte('serviceDate', formatDate(dateTo))
      .range(page * pageSize, (page + 1) * pageSize - 1);

    if (payers.length > 0) {
      query.in("payerName", payers);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error('Error fetching lifecycles:' + error.message);
    }

    allData = allData.concat(data as unknown as ClaimLifecycle[]);
    hasMore = data.length === pageSize;
    page++;
  }

  return allData;
}
