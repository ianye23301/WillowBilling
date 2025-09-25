import { RAWithServiceLine, ClaimLifecycle } from "./temp-types";
import { aggregate } from "./statistics";
import { createClient } from "@/utils/supabase/server"
import { formatDate } from "@/lib/dateUtils"

// This is the function that should be called. This is the same as buildClaimLifecycles | fetchDenialsData
export async function buildClaimLifecycles(dateFrom: Date, dateTo: Date, patientName?: string): Promise<any[]> {

  const claims: RAWithServiceLine[] = await fetchClaimsWithServices(dateFrom, dateTo)

  let allLifecycles: ClaimLifecycle[] = [];
  const lifecycleMap: { [key: string]: ClaimLifecycle } = {};

  if (claims === null) {
    return []
  }

  // This is the main loop that builds all the lifecycles in the map.
  for (const claim of claims) {
    const lifecycleKey = getLifecycleKey(claim);
    if (!lifecycleMap[lifecycleKey]) {
      lifecycleMap[lifecycleKey] = createLifecycle(claim);
    }
    updateLifecycleWithClaim(lifecycleMap[lifecycleKey], claim);
  }

  // After building the lifecycles, we need to analyze them, by processing denied and recovered amounts for each lifecycle
  for (const lifecycle of Object.values(lifecycleMap)) {

    console.log("Lifecycle is:", lifecycle)

    const hasRecoveredClaims = lifecycle.claims.some(
      claim => claim.status === 1 || claim.status === 2
    );

    const allClaimsUnrecovered = lifecycle.claims.every(
      claim => claim.paid_amount === 0 && claim.patient_responsibility === 0 && claim.status === 4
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

    const earliestTransactionDate = Math.min(...lifecycle.claims.map(c => c.transaction_date));

    // Step 2: Filter claims with the latest transaction date
    const earliestClaims = lifecycle.claims.filter(c => c.transaction_date === earliestTransactionDate);

    for (const claim of earliestClaims) {
      totalBilled += claim.billed_amount
    }


    for (const claim of prioritizedClaims) {
      if (lifecycle.denied) {
        for (const service of claim.ra_service_lines) {
          totalRecoveredAmount += service.paid_amount;
          if (!hasRecoveredClaims && allClaimsUnrecovered) {
            totalDeniedAmount += service.billed_amount;
          }

        }
      }
      totalPaid += claim.paid_amount
      totalPatientResponsibility += claim.patient_responsibility;
      final_status = claim.status.toString()
      payerName = claim.payer_name
      patient_id = claim.patient_id || ""

    }
    lifecycle.totalDenied = totalDeniedAmount
    lifecycle.totalRecovered = totalRecoveredAmount;
    lifecycle.totalPatientResponsibility = totalPatientResponsibility;
    lifecycle.remittances = uniqueClaimSet.size
    lifecycle.totalBilled = totalBilled
    lifecycle.totalPaid = totalPaid
    lifecycle.finalStatus = final_status
    lifecycle.patientId = patient_id
    lifecycle.payerName = payerName
    console.log(patient_id)

    allLifecycles = allLifecycles.concat(Object.values(lifecycleMap));
    // const supabase = createClient();
    //   const { data, error } = await supabase
    //     .from('lifecycles')
    //     .insert(lifecycle)
    //     .select()

    // }
  }
  return allLifecycles

}


// Converts an unseen RALine into a new Lifecycle. This Lifecycle is a type that is unique to the frontend.
function createLifecycle(claim: RAWithServiceLine): ClaimLifecycle {
  return {
    serviceDate: claim.service_date,
    patientName: claim.patient_name,
    patientId: "",
    payerName: "",
    claims: [],
    denied: false,
    finalStatus: "",
    totalDenied: 0,
    totalRecovered: 0,
    totalPatientResponsibility: 0,
    remittances: 0,
    totalBilled: 0,
    totalPaid: 0,
  }
}

// This is the unique identifier we'll be using for a singular Lifecycle.
function getLifecycleKey(claim: RAWithServiceLine): string {
  return `${claim.service_date}-${claim.patient_name}`;
}

// Pushes the claim into the lifecycle. If any claim in the lifecycle is denied, mark the lifecycle as denied
function updateLifecycleWithClaim(lifecycle: ClaimLifecycle, claim: RAWithServiceLine) {
  lifecycle.claims.push(claim);
  lifecycle.denied = lifecycle.denied || claim.status === 4;
};

// Edit this to also take patientName and then choose the correct .rpc function
async function fetchClaimsWithServices(dateFrom: Date, dateTo: Date): Promise<RAWithServiceLine[]> {
  const supabase = createClient();
  const { data, error } = await supabase.rpc('fetch_claims_with_services_v2', { start_date: 20240701, end_date: 20240801 });
  console.log("Data from fetchClaimsWithServices:", data)
  if (error) {
    throw new Error('Error fetching claims with services:' + error.message);
  }
  return data as unknown as RAWithServiceLine[]
}
