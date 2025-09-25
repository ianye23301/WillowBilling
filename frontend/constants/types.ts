export interface FilteringCardData {
  dateTo: Date;
  dateFrom: Date;
  payers: string[];
}


// Utilized for the user-side tasks section.
export type User = {
  id: string;
  facility_id: string;
  name: string | null;
  email: string;
  facility?: string;
};

export type Resident = {
  id: string;
  first_name: string;
  last_name: string;
  facility_id: string;
  age: number;
  sex: string;
  date_of_birth: string;
  admission_date: string;
  discharge_date: string | null;
  discharged: boolean;
  primary_diagnosis: string;
  emergency_contact: string;
  hospital: string;
}

import { Icons } from "../components/icons";

export interface NavItem {
  title: string;
  href?: string;
  disabled?: boolean;
  external?: boolean;
  icon?: keyof typeof Icons;
  label?: string;
  description?: string;
  children?: NavItem[];
}
export interface NavItemWithChildren extends NavItem {
  items: NavItemWithChildren[];
}

export interface NavItemWithOptionalChildren extends NavItem {
  items?: NavItemWithChildren[];
}

export interface FooterItem {
  title: string;
  items: {
    title: string;
    href: string;
    external?: boolean;
  }[];
}

export type MainNavItem = NavItemWithOptionalChildren;

export type SidebarNavItem = NavItemWithChildren;

export interface Adjustment {
  group_code: string;
  reason_code: string;
  adjustment_amount: number;
}

export interface remarks {
  remark_code: string;
}

export interface ServiceLines {
  procedureCode: string;
  billedAmount: number;
  paidAmount: number;
  totalAdjustment: number;
  deductible: number;
  copay: number;
  coinsurance: number;
  adjustments: Adjustment[];
  remarks: remarks[];
  modifiers: string[]
}


export interface DateRange {
  from: Date | undefined;
  to?: Date | undefined;
}

export interface Service {
  procedureCode: string;
  billedAmount: number;
  paidAmount: number;
  totalAdjustment: number;
  deductible: number;
  copay: number;
  coinsurance: number;
  adjustments: Adjustment[];
  remarks: remarks[];
  modifiers: string[]
}


export interface Claim {
  claim_id: string;
  status: number; // This status shows if denied or not.
  payer_name: string; // this is what is weird, half snake half camel.
  transaction_date: number;
  billedAmount: number;
  paidAmount: number;
  totalAdjustment: number;
  patientResponsibility: number;
  linker: string;
  serviceDate: number;
  patient_name: string;
  patientId?: string
  services: Service[];
}

// NOTE: THIS IS WHAT I'M USING FOR OUR LOGS! THIS IS IMPORTANT TO KNOW AS IT DOES NOT CONFORM TO OUR PREVIOUS TYPES. 
// We can spend some time later to conform all our types. We also need to figure out our typing (SQL snake_case vs. camelCase for JS)
export interface ClaimLog {
  invoiceId: string;
  patientName: string;
  payer: string;
  dateOfService: Date | null;
  charge: number;
  provider: string;
  action: "submitted-claim" | "received-superbill" | "received-claim-response" | "appealed-denial";
  response?: {
    type: "approval" | "denial";
    date?: Date | null;
    amount?: number;
    reason?: string;
  };
  note?: string;
  timestamp: Date;
};

export interface ClaimLogSnakeCase {
  invoice_id: string;
  patient_name: string;
  payer: string;
  date_of_service: Date;
  charge: number;
  provider: string;
  action: "submitted-claim" | "received-superbill" | "received-claim-response" | "appealed-denial";
  response?: {
    type: "approval" | "denial";
    date?: Date;
    amount?: number;
    reason?: string;
  };
  note?: string;
  timestamp: Date;
};

export interface StageLog extends ClaimLog {
  stage: string;
}

export interface StageLogSnakeCase extends ClaimLogSnakeCase {
  stage: string;
}

export interface ClaimLifecycle {
  serviceDate: number;
  claims: Claim[];
  denied: boolean;
  totalDenied: number;
  totalRecovered: number;
  totalPatientResponsibility: number;
  totalPaid: number;
  patientName: string;
  remittances: number;
  totalBilled: number;
  final_status: string;
  patientId: string;
  payerName: string;
}


export interface Filters {
  patientName?: string;
  dateRange?: {
    from: number,
    to: number
  };
  checkDateRange?: {
    from: number,
    to: number
  }
  denied?: boolean;
  payers?: string[];
  denialReasons?: string[];
  remarkCodes?: string[]
}

export interface TableSettings {
  offset: number;
  sortColumn: string;
  sortOrder: string;
}

export interface DenialGroup {
  id: string;
  denialReason: string;
  denialReasonDetails?: string;
  responsibility: string;
  insuranceName: string;
  carc: string;
  carcDescription: string;
  rarc: string;
  rarcDescription: string;
  denials: string;
  totalCharges: string;
  details: DenialDetails;
  status: string;
}

export interface DenialDetails {
  carc: string;
  rarc: string;
  claims: Claim[];
}


export interface SubmittedService {
  procedureCode: string;
  procedureDescription?: string;
  serviceDate: string;
  modifiers: string[];
}


interface DemographicInfo {
  patientName: string;
  guarantorName?: string;
  relationshipToGuarantor: string;
  patientId?: string;
  insuredId?: string;
  patientDOB: number;
  patientAddress?: string;
  patientGender?: string;
}

interface SubmittedClaimInfo {
  claimId: string;
  serviceDate: number;
  chargeAmount: number;
  services: SubmittedService[]
  diagnoses: string[]
  priorAuth: string;
}
interface ProviderInfo {
  taxId: string;
  renderingNPI: string;
  billingAddress: string;
  billingNPI: string;
  referringNPI?: string;
  renderingName?: string;
  referringName?: string;
}

interface PayerInfo {
  payerName: string;
  payerAddress: string;
}


export interface SubmittedClaim {
  demographicInfo: DemographicInfo
  claimInfo: SubmittedClaimInfo
  providerInfo: ProviderInfo
  payerInfo: PayerInfo
}

export type ClaimCategories =
  | "demographicInfo"
  | "claimInfo"
  | "providerInfo"
  | "payerInfo"

export interface Tasks {
  category: ClaimCategories
  details: string[];
  claimId: string;
}

export interface Work {
  category: ClaimCategories
  toWork: Record<string, any>;
}

export interface TaskResult {
  claimId: string;
  patientName: string; // Add patient name for context
  serviceDate: number;  // Add service date for context
  providerResponsibility: Work[];
}


export interface RemarkDetails {
  count: number;
  description: string;
}

export interface AdjustmentSummary {
  count: number;
  totalDeniedAmount: number;
  remarkMap: { [remarkCode: string]: RemarkDetails };
}


export interface PayerAdjustmentSummary {
  [payerName: string]: Array<{ adjustmentCode: string; remarkCode: string; count: number, recovered: number }>;
}
