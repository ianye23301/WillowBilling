export interface Remark {
    remark_code: string;
}

export interface Adjustment {
    group_code: string;
    reason_code: string;
    adjustment_amount: number;
  }

export type ServiceLine = {
    remarks: string[];
    modifiers: string[];
    adjustments: any[]; 
    paid_amount: number;
    billed_amount: number;
    procedure_code: string;
  };
  
export type OldRAWithServiceLine = {
    patientId: string;
    status: number;
    payerName: string;
    transactionDate: number; 
    billedAmount: number;
    paidAmount: number;
    patientName: string;
    totalAdjustment: number;
    patientResponsibility: number;
    linker: string;
    serviceDate: number; 
    services: ServiceLine[];
  };


  export type RAWithServiceLine = {
    patient_id?: string;
    status: number;
    payer_name: string;
    transaction_date: number; 
    billed_amount: number;
    paid_amount: number;
    patient_name: string;
    total_adjustment: number;
    patient_responsibility: number;
    linker: string;
    service_date: number; 
    ra_service_lines: ServiceLine[];
  };



// This is the new ClaimLifecycle type. The exact same but finalStatus is camelcased. This is a type that is unique to the frontend (thus the camelcasing).
export interface ClaimLifecycle {
    serviceDate: number;
    claims: RAWithServiceLine[];
    denied: boolean;
    totalDenied: number;
    totalRecovered: number;
    totalPatientResponsibility: number;
    totalPaid: number;
    patientName: string;
    remittances: number;
    totalBilled: number;
    finalStatus: string;
    patientId: string;
    payerName: string;
  }
  

  export interface OldClaimLifecycle {
    serviceDate: number;
    claims: OldRAWithServiceLine[];
    denied: boolean;
    totalDenied: number;
    totalRecovered: number;
    totalPatientResponsibility: number;
    totalPaid: number;
    patientName: string;
    remittances: number;
    totalBilled: number;
    finalStatus: string;
    patientId: string;
    payerName: string;
  }
  