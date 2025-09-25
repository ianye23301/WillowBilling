import { Tables } from "@/constants/database.types"

export type SupabasePatient = Tables<"willow_patients">
export type SupabaseClaim = Tables<"willow_claims">
export type SupabaseLog = Tables<"willow_logs">

export interface Adjustment {
    group_code: string;
    reason_code: string;
    adjustment_amount: number;
  }
  
  export interface Remarks {
    remark_code: string;
  }
  
  export interface ServiceLines {
    procedure_code: string;
    billed_amount: number;
    paid_amount: number;
    total_adjustment: number;
    deductible: number;
    copay: number;
    coinsurance: number;
    adjustments: Adjustment[];
    remarks: Remarks[];
    modifiers: string[]
  }