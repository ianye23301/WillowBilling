export type PriorAuthStatus = 'not_started' | 'pending' | 'submitted' | 'approved' | 'denied'

export interface PriorAuthPatient {
  // Base patient fields
  id: string
  first_name: string
  last_name: string
  email: string
  phone_number: string | null
  date_of_birth: string | null
  
  // Prior auth specific fields
  insurance_provider: string
  insurance_id: string
  procedure_code: string
  diagnosis_code: string
  prior_auth_due_date: string
  prior_auth_status: PriorAuthStatus
  provider_notes: string
  last_submission_date?: string
  urgency_level: 'low' | 'medium' | 'high'
  
  // Additional fields for prior auth
  payer_specific_plan: string
  provider_npi: string
  medical_notes: string[]
  diagnosis_description: string
  procedure_description: string
  requested_service_date: string
  clinical_indications: string[]
  supporting_documents: Array<{
    type: string
    url: string
    date_added: string
  }>
  auth_tracking_number?: string
  estimated_cost: number
  submission_type?: 'call' | 'form'
}

// Mock data
export const mockPriorAuthPatients: PriorAuthPatient[] = [
  {
    id: "1",
    first_name: "John",
    last_name: "Doe",
    email: "john.doe@gmail.com",
    phone_number: "+1234567890",
    date_of_birth: "2005-04-15",
    insurance_provider: "Aetna",
    insurance_id: "12345",
    procedure_code: "99215",
    diagnosis_code: "I49.9",
    prior_auth_due_date: "2023-11-15",
    prior_auth_status: "not_started",
    provider_notes: "Patient requires office visit for cardiac arrhythmia evaluation",
    urgency_level: "high",
    payer_specific_plan: "Premium PPO",
    provider_npi: "1234567890",
    medical_notes: ["Cardiac arrhythmia evaluation needed", "Patient reports irregular heartbeat"],
    diagnosis_description: "Cardiac Arrhythmia",
    procedure_description: "Office Visit - Level 5",
    requested_service_date: "2023-11-15",
    clinical_indications: ["Irregular heartbeat", "Requires cardiac evaluation"],
    supporting_documents: [
      {
        type: "Medical Report",
        url: "https://example.com/medical-report.pdf",
        date_added: "2023-11-01"
      }
    ],
    auth_tracking_number: "ABC123",
    estimated_cost: 350
  },
  {
    id: "2",
    first_name: "Jane",
    last_name: "Smith",
    email: "jane.smith@example.com",
    phone_number: "+1987654321",
    date_of_birth: "1992-05-15",
    insurance_provider: "Aetna",
    insurance_id: "AE789012",
    procedure_code: "67890",
    diagnosis_code: "E11.9",
    prior_auth_due_date: "2024-11-05",
    prior_auth_status: "not_started",
    provider_notes: "Diabetes follow-up",
    urgency_level: "high",
    payer_specific_plan: "Premium PPO",
    provider_npi: "9876543210",
    medical_notes: ["Type 2 Diabetes", "Regular monitoring required"],
    diagnosis_description: "Type 2 Diabetes without complications",
    procedure_description: "Comprehensive diabetic evaluation",
    requested_service_date: "2024-03-28",
    clinical_indications: ["Elevated A1C", "Frequent urination", "Increased thirst"],
    supporting_documents: [
      {
        type: "Lab Results",
        url: "https://example.com/lab-results.pdf",
        date_added: "2024-03-24"
      }
    ],
    auth_tracking_number: "DEF456",
    estimated_cost: 250
  },
  {
    id: "3",
    first_name: "Robert",
    last_name: "Johnson",
    email: "robert.j@example.com",
    phone_number: "+1122334455",
    date_of_birth: "1975-08-22",
    insurance_provider: "UnitedHealth",
    insurance_id: "UH345678",
    procedure_code: "99214",
    diagnosis_code: "M54.5",
    prior_auth_due_date: "2024-10-29",
    prior_auth_status: "not_started",
    provider_notes: "Lower back pain evaluation",
    urgency_level: "medium",
    payer_specific_plan: "Choice Plus",
    provider_npi: "5432109876",
    medical_notes: ["Chronic lower back pain", "Failed conservative treatment"],
    diagnosis_description: "Low back pain",
    procedure_description: "MRI of lumbar spine",
    requested_service_date: "2024-04-01",
    clinical_indications: ["Pain > 6 weeks", "Radiating pain", "Failed PT"],
    supporting_documents: [
      {
        type: "X-Ray Report",
        url: "https://example.com/xray.pdf",
        date_added: "2024-03-23"
      },
      {
        type: "PT Notes",
        url: "https://example.com/pt-notes.pdf",
        date_added: "2024-03-22"
      }
    ],
    auth_tracking_number: "GHI789",
    estimated_cost: 800
  }
]