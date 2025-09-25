// import { Separator } from "@/components/ui/separator";
// import { FilteringCard } from "@/components/filtering-card";
// import { SearchParams } from "nuqs/parsers";
// import { searchParamsCache, parseSearchParamString } from "@/lib/searchparams";
// import RenderedClaimsSubmittedGraph from "./(default-dashboard)/views/rendered-claims-submitted-graph";
// import PayerDenialsTable from "./(default-dashboard)/views/payer-denials-table";
// type pageProps = {
//   searchParams: SearchParams;
// };

// export default async function RevenuePage({ searchParams }: pageProps) {
//   searchParamsCache.parse(searchParams);

//   const dateTo = searchParamsCache.get("dateTo") as Date;
//   const dateFrom = searchParamsCache.get("dateFrom") as Date;
//   const payers: string[] = parseSearchParamString(
//     searchParamsCache.get("payers") as string
//   );

//   return (
//     <div className="mx-auto p-6 space-y-6">
//       <FilteringCard />
//       <Separator />

//       {/* All custom components */}
//       <RenderedClaimsSubmittedGraph dateFrom={dateFrom} dateTo={dateTo} payers={payers} />
//       <PayerDenialsTable dateFrom={dateFrom} dateTo={dateTo} payers={payers} />
//     </div>
//   );
// }

// Temporary overlay for testing!!
import { LoadingOverlay } from "@/components/LoadingOverlay";
import AuditAndLog from "./logs/AuditAndLog";
import { Suspense } from "react";
import { createClient } from "@/utils/supabase/server"
import { ClaimLog, StageLog } from "@/constants/types";
import { toast } from "sonner"
import { snakeToCamelCase } from "@/utils/case";
import { SupabaseClaim, SupabaseLog, SupabasePatientAndClaim, SupabaseEnrichedLog } from "@/constants/database.types.wrapper"

export default async function Page() {
  const supabase = createClient();

  const fetchEnrichedLogsData = async (): Promise<SupabaseEnrichedLog[]> => {
    {/* @ts-ignore */}
    const { data, error } = await supabase.from("willow_logs" as string)
    .select(`
      *,claim:willow_claims!inner(*, patient:willow_patients!patient_id(*))`)
    .returns<SupabaseEnrichedLog[]>()
    if (error) { console.log("Error fetching logs")}
    return data as SupabaseEnrichedLog[]
  }

  const fetchClaimsData = async(): Promise<SupabasePatientAndClaim[]> => { 
      {/* @ts-ignore */}
    const { data, error } = await supabase.from("willow_claims" as string)
      .select(`
        *,
        patient:willow_patients(*)
      `)
    if (error) { throw Error("Error fetching claims: " + error.message) }
    return data as SupabasePatientAndClaim[]
  }

  const claimsData = await fetchClaimsData() 
  const logsData = await fetchEnrichedLogsData()

  return (
    <Suspense fallback={<LoadingOverlay />}>
      <AuditAndLog claimsData = {claimsData} logsData = {logsData} />
    </Suspense>
  );
}
