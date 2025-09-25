/**
 * As the name suggests, this is a wrapper / utility file around the database.types.ts. Just simplifies the export process for these specific tables.
 */

import { Tables } from "@/constants/database.types";

{/* @ts-ignore */}
export type SupabasePatient = Tables<"willow_patients">;

{/* @ts-ignore */}
export type SupabaseClaim = Tables<"willow_claims">;

{/* @ts-ignore */}
export type SupabaseLog = Tables<"willow_logs">;

export type SupabasePatientAndClaim = SupabaseClaim & {
    patient: SupabasePatient
}

export type SupabasePayment = Tables<"willow_payments">


// const { data, error } = await supabase
// .from("willow_claims" as string)
// .select(`
//   *,
//   patient:willow_patients_dev(*)
// `)


export type SupabaseEnrichedLog = SupabaseLog & {
    claim: SupabaseClaim & {
        patient: SupabasePatient
    }
}

export type SupabaseEnrichedPayment = SupabasePayment & {
    claim: SupabaseClaim & {
        patient: SupabasePatient
    }
}