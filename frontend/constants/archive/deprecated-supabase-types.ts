import { ClaimLifecycle } from '@/constants/types';
// https://supabase.com/docs/guides/api/rest/generating-types
// This definition for RAData is for 'ra' table, and strictly adheres to the database schema. 

// This is a deprecated (type) table, and should not be continued to be used!
export interface RAData { 
    claim_id: string; 
    status: number; 
    billed_amount: number; 
    paid_amount: number; 
    payer_claim_control: string; 
    payer_id: string; 
    payee_id: string; 
    payment_method: string; 
    transaction_date: number; 
    linker: string; 
    payer_name: string; 
    service_date: number; 
    patient_id: string; 
    patient_responsibility: number; 
    total_adjustment: number; 
    patient_name: string; 
  }


export interface ClaimsData { 
  claim_id: number; 
  date_of_service: string; 
  worked_by: string; 
  worked_on: string; 
  charge: number; 
  insurer: string; 
  payer_id: string; 
  insured_id: string; 
  patient: string; 
  account_number: number; 
  patient_id: string; 
  referred_by: string; 
  npi_referring: string; 
  submission_date: string;
}

export type LifecyclesData = ClaimLifecycle;
