export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      anthem_hash_test: {
        Row: {
          cpt_modifiers: Json | null
          created_at: string
          id: string
          paid_amount: number | null
          patient_name: string | null
          service_date: number | null
        }
        Insert: {
          cpt_modifiers?: Json | null
          created_at?: string
          id?: string
          paid_amount?: number | null
          patient_name?: string | null
          service_date?: number | null
        }
        Update: {
          cpt_modifiers?: Json | null
          created_at?: string
          id?: string
          paid_amount?: number | null
          patient_name?: string | null
          service_date?: number | null
        }
        Relationships: []
      }
      claims: {
        Row: {
          account_number: string | null
          charge: number | null
          claim_id: string
          date_of_service: string | null
          insured_id: string | null
          insurer: string | null
          npi_referring: string | null
          patient: string | null
          patient_id: string | null
          payer_id: string | null
          referred_by: string | null
          submission_date: string | null
          worked_by: string | null
          worked_on: string | null
        }
        Insert: {
          account_number?: string | null
          charge?: number | null
          claim_id: string
          date_of_service?: string | null
          insured_id?: string | null
          insurer?: string | null
          npi_referring?: string | null
          patient?: string | null
          patient_id?: string | null
          payer_id?: string | null
          referred_by?: string | null
          submission_date?: string | null
          worked_by?: string | null
          worked_on?: string | null
        }
        Update: {
          account_number?: string | null
          charge?: number | null
          claim_id?: string
          date_of_service?: string | null
          insured_id?: string | null
          insurer?: string | null
          npi_referring?: string | null
          patient?: string | null
          patient_id?: string | null
          payer_id?: string | null
          referred_by?: string | null
          submission_date?: string | null
          worked_by?: string | null
          worked_on?: string | null
        }
        Relationships: []
      }
      claims_json: {
        Row: {
          claim_json: Json | null
          created_at: string
          id: string
          service_line_json: Json | null
        }
        Insert: {
          claim_json?: Json | null
          created_at?: string
          id?: string
          service_line_json?: Json | null
        }
        Update: {
          claim_json?: Json | null
          created_at?: string
          id?: string
          service_line_json?: Json | null
        }
        Relationships: []
      }
      ian_ra: {
        Row: {
          billed_amount: number
          claim_id: string | null
          insured_id: string | null
          linker: string
          paid_amount: number
          patient_id: string | null
          patient_name: string
          patient_responsibility: number | null
          payee_id: string | null
          payer_claim_control: string | null
          payer_id: string | null
          payer_name: string | null
          payment_method: string | null
          service_date: number
          status: number
          total_adjustment: number | null
          transaction_date: number
        }
        Insert: {
          billed_amount: number
          claim_id?: string | null
          insured_id?: string | null
          linker?: string
          paid_amount: number
          patient_id?: string | null
          patient_name: string
          patient_responsibility?: number | null
          payee_id?: string | null
          payer_claim_control?: string | null
          payer_id?: string | null
          payer_name?: string | null
          payment_method?: string | null
          service_date: number
          status: number
          total_adjustment?: number | null
          transaction_date: number
        }
        Update: {
          billed_amount?: number
          claim_id?: string | null
          insured_id?: string | null
          linker?: string
          paid_amount?: number
          patient_id?: string | null
          patient_name?: string
          patient_responsibility?: number | null
          payee_id?: string | null
          payer_claim_control?: string | null
          payer_id?: string | null
          payer_name?: string | null
          payment_method?: string | null
          service_date?: number
          status?: number
          total_adjustment?: number | null
          transaction_date?: number
        }
        Relationships: []
      }
      ian_service_lines: {
        Row: {
          adjustments: Json | null
          billed_amount: number
          claim_id: string | null
          code_type: string | null
          coinsurance: number | null
          copay: number | null
          deductible: number | null
          id: string
          linker: string
          modifiers: Json | null
          paid_amount: number
          payer_claim_control: string | null
          payer_name: string | null
          procedure_code: string
          remarks: Json | null
          service_date: number
          total_pr: number | null
          trace_number: number
        }
        Insert: {
          adjustments?: Json | null
          billed_amount: number
          claim_id?: string | null
          code_type?: string | null
          coinsurance?: number | null
          copay?: number | null
          deductible?: number | null
          id?: string
          linker: string
          modifiers?: Json | null
          paid_amount: number
          payer_claim_control?: string | null
          payer_name?: string | null
          procedure_code: string
          remarks?: Json | null
          service_date: number
          total_pr?: number | null
          trace_number: number
        }
        Update: {
          adjustments?: Json | null
          billed_amount?: number
          claim_id?: string | null
          code_type?: string | null
          coinsurance?: number | null
          copay?: number | null
          deductible?: number | null
          id?: string
          linker?: string
          modifiers?: Json | null
          paid_amount?: number
          payer_claim_control?: string | null
          payer_name?: string | null
          procedure_code?: string
          remarks?: Json | null
          service_date?: number
          total_pr?: number | null
          trace_number?: number
        }
        Relationships: []
      }
      lifecycles_v4: {
        Row: {
          claims: Json | null
          denied: boolean | null
          final_status: string | null
          id: number
          patientId: string | null
          patientName: string | null
          payerName: string | null
          remittances: number | null
          serviceDate: number
          totalBilled: number | null
          totalDenied: number | null
          totalPaid: number | null
          totalPatientResponsibility: number | null
          totalRecovered: number | null
        }
        Insert: {
          claims?: Json | null
          denied?: boolean | null
          final_status?: string | null
          id?: number
          patientId?: string | null
          patientName?: string | null
          payerName?: string | null
          remittances?: number | null
          serviceDate: number
          totalBilled?: number | null
          totalDenied?: number | null
          totalPaid?: number | null
          totalPatientResponsibility?: number | null
          totalRecovered?: number | null
        }
        Update: {
          claims?: Json | null
          denied?: boolean | null
          final_status?: string | null
          id?: number
          patientId?: string | null
          patientName?: string | null
          payerName?: string | null
          remittances?: number | null
          serviceDate?: number
          totalBilled?: number | null
          totalDenied?: number | null
          totalPaid?: number | null
          totalPatientResponsibility?: number | null
          totalRecovered?: number | null
        }
        Relationships: []
      }
      patients: {
        Row: {
          create_at: string
          email: string
          first_name: string
          id: string
          last_name: string | null
          phone_number: string | null
        }
        Insert: {
          create_at?: string
          email: string
          first_name: string
          id?: string
          last_name?: string | null
          phone_number?: string | null
        }
        Update: {
          create_at?: string
          email?: string
          first_name?: string
          id?: string
          last_name?: string | null
          phone_number?: string | null
        }
        Relationships: []
      }
      payer_matrix: {
        Row: {
          allowed_amount: number | null
          created_at: string
          id: number
          max_occurrences: number | null
          non_null_count: number | null
          occurrences: number | null
          payer_name: string | null
          procedure_code: string | null
        }
        Insert: {
          allowed_amount?: number | null
          created_at?: string
          id?: number
          max_occurrences?: number | null
          non_null_count?: number | null
          occurrences?: number | null
          payer_name?: string | null
          procedure_code?: string | null
        }
        Update: {
          allowed_amount?: number | null
          created_at?: string
          id?: number
          max_occurrences?: number | null
          non_null_count?: number | null
          occurrences?: number | null
          payer_name?: string | null
          procedure_code?: string | null
        }
        Relationships: []
      }
      payer_matrix_sitter: {
        Row: {
          allowed_amount: number | null
          created_at: string
          id: number
          max_occurrences: number | null
          non_null_count: number | null
          occurrences: number | null
          payer_name: string | null
          procedure_code: string | null
        }
        Insert: {
          allowed_amount?: number | null
          created_at?: string
          id?: number
          max_occurrences?: number | null
          non_null_count?: number | null
          occurrences?: number | null
          payer_name?: string | null
          procedure_code?: string | null
        }
        Update: {
          allowed_amount?: number | null
          created_at?: string
          id?: number
          max_occurrences?: number | null
          non_null_count?: number | null
          occurrences?: number | null
          payer_name?: string | null
          procedure_code?: string | null
        }
        Relationships: []
      }
      payer_matrix_v2: {
        Row: {
          allowed_amount: number | null
          id: number
          occurrences: number | null
          payer_name: string | null
          procedure_code: string | null
        }
        Insert: {
          allowed_amount?: number | null
          id?: number
          occurrences?: number | null
          payer_name?: string | null
          procedure_code?: string | null
        }
        Update: {
          allowed_amount?: number | null
          id?: number
          occurrences?: number | null
          payer_name?: string | null
          procedure_code?: string | null
        }
        Relationships: []
      }
      ra: {
        Row: {
          billed_amount: number | null
          claim_id: string | null
          linker: string
          paid_amount: number | null
          patient_id: string | null
          patient_name: string
          patient_responsibility: number | null
          payee_id: string | null
          payer_claim_control: string | null
          payer_id: string | null
          payer_name: string | null
          payment_method: string | null
          service_date: number
          status: number
          total_adjustment: number | null
          transaction_date: number | null
        }
        Insert: {
          billed_amount?: number | null
          claim_id?: string | null
          linker?: string
          paid_amount?: number | null
          patient_id?: string | null
          patient_name: string
          patient_responsibility?: number | null
          payee_id?: string | null
          payer_claim_control?: string | null
          payer_id?: string | null
          payer_name?: string | null
          payment_method?: string | null
          service_date: number
          status: number
          total_adjustment?: number | null
          transaction_date?: number | null
        }
        Update: {
          billed_amount?: number | null
          claim_id?: string | null
          linker?: string
          paid_amount?: number | null
          patient_id?: string | null
          patient_name?: string
          patient_responsibility?: number | null
          payee_id?: string | null
          payer_claim_control?: string | null
          payer_id?: string | null
          payer_name?: string | null
          payment_method?: string | null
          service_date?: number
          status?: number
          total_adjustment?: number | null
          transaction_date?: number | null
        }
        Relationships: []
      }
      ra_service_lines: {
        Row: {
          adjustments: Json | null
          billed_amount: number
          claim_id: string | null
          code_type: string | null
          coinsurance: number | null
          copay: number | null
          deductible: number | null
          id: string
          linker: string | null
          modifiers: Json | null
          paid_amount: number | null
          payer_claim_control: string
          payer_name: string | null
          procedure_code: string
          remarks: Json | null
          service_date: string | null
          total_pr: number | null
          trace_number: number | null
        }
        Insert: {
          adjustments?: Json | null
          billed_amount: number
          claim_id?: string | null
          code_type?: string | null
          coinsurance?: number | null
          copay?: number | null
          deductible?: number | null
          id?: string
          linker?: string | null
          modifiers?: Json | null
          paid_amount?: number | null
          payer_claim_control: string
          payer_name?: string | null
          procedure_code: string
          remarks?: Json | null
          service_date?: string | null
          total_pr?: number | null
          trace_number?: number | null
        }
        Update: {
          adjustments?: Json | null
          billed_amount?: number
          claim_id?: string | null
          code_type?: string | null
          coinsurance?: number | null
          copay?: number | null
          deductible?: number | null
          id?: string
          linker?: string | null
          modifiers?: Json | null
          paid_amount?: number | null
          payer_claim_control?: string
          payer_name?: string | null
          procedure_code?: string
          remarks?: Json | null
          service_date?: string | null
          total_pr?: number | null
          trace_number?: number | null
        }
        Relationships: []
      }
      service_lines: {
        Row: {
          claim_id: string | null
          cpt_hcpcs: string | null
          date_of_service: string | null
          diagnosis_codes: string | null
          diagnosis_pointer: string | null
          id: number
          line_charge: number | null
          line_identifier: string | null
          modifiers: string | null
          ndc_codes: string | null
          place_of_service: string | null
          rendering_legacy_number: string | null
          rendering_provider: string | null
          rendering_provider_npi: string | null
          service_unit_code: string | null
          service_units: string | null
          taxonomy_code: string | null
        }
        Insert: {
          claim_id?: string | null
          cpt_hcpcs?: string | null
          date_of_service?: string | null
          diagnosis_codes?: string | null
          diagnosis_pointer?: string | null
          id?: never
          line_charge?: number | null
          line_identifier?: string | null
          modifiers?: string | null
          ndc_codes?: string | null
          place_of_service?: string | null
          rendering_legacy_number?: string | null
          rendering_provider?: string | null
          rendering_provider_npi?: string | null
          service_unit_code?: string | null
          service_units?: string | null
          taxonomy_code?: string | null
        }
        Update: {
          claim_id?: string | null
          cpt_hcpcs?: string | null
          date_of_service?: string | null
          diagnosis_codes?: string | null
          diagnosis_pointer?: string | null
          id?: never
          line_charge?: number | null
          line_identifier?: string | null
          modifiers?: string | null
          ndc_codes?: string | null
          place_of_service?: string | null
          rendering_legacy_number?: string | null
          rendering_provider?: string | null
          rendering_provider_npi?: string | null
          service_unit_code?: string | null
          service_units?: string | null
          taxonomy_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "service_lines_claim_id_fkey"
            columns: ["claim_id"]
            isOneToOne: false
            referencedRelation: "claims"
            referencedColumns: ["claim_id"]
          },
        ]
      }
      test_ra: {
        Row: {
          billed_amount: number | null
          claim_id: string | null
          linker: string
          paid_amount: number | null
          patient_id: string | null
          patient_name: string
          patient_responsibility: number | null
          payee_id: string | null
          payer_claim_control: string | null
          payer_id: string | null
          payer_name: string | null
          payment_method: string | null
          service_date: number
          status: number
          total_adjustment: number | null
          transaction_date: number | null
        }
        Insert: {
          billed_amount?: number | null
          claim_id?: string | null
          linker?: string
          paid_amount?: number | null
          patient_id?: string | null
          patient_name: string
          patient_responsibility?: number | null
          payee_id?: string | null
          payer_claim_control?: string | null
          payer_id?: string | null
          payer_name?: string | null
          payment_method?: string | null
          service_date: number
          status: number
          total_adjustment?: number | null
          transaction_date?: number | null
        }
        Update: {
          billed_amount?: number | null
          claim_id?: string | null
          linker?: string
          paid_amount?: number | null
          patient_id?: string | null
          patient_name?: string
          patient_responsibility?: number | null
          payee_id?: string | null
          payer_claim_control?: string | null
          payer_id?: string | null
          payer_name?: string | null
          payment_method?: string | null
          service_date?: number
          status?: number
          total_adjustment?: number | null
          transaction_date?: number | null
        }
        Relationships: []
      }
      test_ra_service_lines: {
        Row: {
          adjustments: Json | null
          billed_amount: number
          claim_id: string | null
          code_type: string | null
          coinsurance: number | null
          copay: number | null
          deductible: number | null
          id: string
          linker: string | null
          modifiers: Json | null
          paid_amount: number | null
          payer_claim_control: string
          payer_name: string | null
          procedure_code: string
          remarks: Json | null
          service_date: string | null
          total_pr: number | null
          trace_number: number | null
        }
        Insert: {
          adjustments?: Json | null
          billed_amount: number
          claim_id?: string | null
          code_type?: string | null
          coinsurance?: number | null
          copay?: number | null
          deductible?: number | null
          id?: string
          linker?: string | null
          modifiers?: Json | null
          paid_amount?: number | null
          payer_claim_control: string
          payer_name?: string | null
          procedure_code: string
          remarks?: Json | null
          service_date?: string | null
          total_pr?: number | null
          trace_number?: number | null
        }
        Update: {
          adjustments?: Json | null
          billed_amount?: number
          claim_id?: string | null
          code_type?: string | null
          coinsurance?: number | null
          copay?: number | null
          deductible?: number | null
          id?: string
          linker?: string | null
          modifiers?: Json | null
          paid_amount?: number | null
          payer_claim_control?: string
          payer_name?: string | null
          procedure_code?: string
          remarks?: Json | null
          service_date?: string | null
          total_pr?: number | null
          trace_number?: number | null
        }
        Relationships: []
      }
      underpayments: {
        Row: {
          created_at: string
          id: string
          linker: string | null
          paid_amount: number | null
          patient_name: string | null
          payer_group: string | null
          payer_name: string | null
          service_date: number | null
          transaction_date: number | null
          underpayment_linker: string | null
          variance: number | null
        }
        Insert: {
          created_at?: string
          id?: string
          linker?: string | null
          paid_amount?: number | null
          patient_name?: string | null
          payer_group?: string | null
          payer_name?: string | null
          service_date?: number | null
          transaction_date?: number | null
          underpayment_linker?: string | null
          variance?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          linker?: string | null
          paid_amount?: number | null
          patient_name?: string | null
          payer_group?: string | null
          payer_name?: string | null
          service_date?: number | null
          transaction_date?: number | null
          underpayment_linker?: string | null
          variance?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "underpayments_linker_fkey"
            columns: ["linker"]
            isOneToOne: false
            referencedRelation: "ra"
            referencedColumns: ["linker"]
          },
          {
            foreignKeyName: "underpayments_underpayment_linker_fkey1"
            columns: ["underpayment_linker"]
            isOneToOne: false
            referencedRelation: "ra"
            referencedColumns: ["linker"]
          },
        ]
      }
      underpayments_hash: {
        Row: {
          cpt_modifiers: Json | null
          created_at: string
          hash_id: string | null
          id: string
          linker: string | null
          paid_amount: number | null
          patient_name: string | null
          payer_group_name: string | null
          payer_name: string | null
          service_date: number | null
        }
        Insert: {
          cpt_modifiers?: Json | null
          created_at?: string
          hash_id?: string | null
          id?: string
          linker?: string | null
          paid_amount?: number | null
          patient_name?: string | null
          payer_group_name?: string | null
          payer_name?: string | null
          service_date?: number | null
        }
        Update: {
          cpt_modifiers?: Json | null
          created_at?: string
          hash_id?: string | null
          id?: string
          linker?: string | null
          paid_amount?: number | null
          patient_name?: string | null
          payer_group_name?: string | null
          payer_name?: string | null
          service_date?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "underpayments_hash_linker_fkey1"
            columns: ["linker"]
            isOneToOne: false
            referencedRelation: "ra"
            referencedColumns: ["linker"]
          },
        ]
      }
      underpayments_hash_sitter: {
        Row: {
          cpt_modifiers: Json | null
          created_at: string
          id: string
          linker: string | null
          paid_amount: number | null
          patient_name: string | null
          payer_group_name: string | null
          payer_name: string | null
          service_date: number | null
        }
        Insert: {
          cpt_modifiers?: Json | null
          created_at?: string
          id?: string
          linker?: string | null
          paid_amount?: number | null
          patient_name?: string | null
          payer_group_name?: string | null
          payer_name?: string | null
          service_date?: number | null
        }
        Update: {
          cpt_modifiers?: Json | null
          created_at?: string
          id?: string
          linker?: string | null
          paid_amount?: number | null
          patient_name?: string | null
          payer_group_name?: string | null
          payer_name?: string | null
          service_date?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "underpayments_hash_linker_fkey"
            columns: ["linker"]
            isOneToOne: false
            referencedRelation: "ra"
            referencedColumns: ["linker"]
          },
        ]
      }
      underpayments_hash_test: {
        Row: {
          cpt_modifiers: Json | null
          created_at: string
          id: string
          linker: string | null
          paid_amount: number | null
          patient_name: string | null
          payer_group_name: string | null
          payer_name: string | null
          service_date: number | null
        }
        Insert: {
          cpt_modifiers?: Json | null
          created_at?: string
          id?: string
          linker?: string | null
          paid_amount?: number | null
          patient_name?: string | null
          payer_group_name?: string | null
          payer_name?: string | null
          service_date?: number | null
        }
        Update: {
          cpt_modifiers?: Json | null
          created_at?: string
          id?: string
          linker?: string | null
          paid_amount?: number | null
          patient_name?: string | null
          payer_group_name?: string | null
          payer_name?: string | null
          service_date?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "underpayments_hash_test_linker_fkey"
            columns: ["linker"]
            isOneToOne: false
            referencedRelation: "ra"
            referencedColumns: ["linker"]
          },
        ]
      }
      users: {
        Row: {
          created_at: string
          email: string | null
          facility: string | null
          first_name: string | null
          id: string
          last_name: string | null
        }
        Insert: {
          created_at?: string
          email?: string | null
          facility?: string | null
          first_name?: string | null
          id: string
          last_name?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          facility?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
        }
        Relationships: []
      }
      willow_logs: {
        Row: {
          action: string
          charge: number
          created_at: string
          date_of_service: string
          id: string
          invoice_id: string
          note: string | null
          patient_name: string | null
          payer: string
          provider: string
          response: Json | null
          timestamp: string | null
        }
        Insert: {
          action: string
          charge: number
          created_at?: string
          date_of_service: string
          id?: string
          invoice_id: string
          note?: string | null
          patient_name?: string | null
          payer: string
          provider: string
          response?: Json | null
          timestamp?: string | null
        }
        Update: {
          action?: string
          charge?: number
          created_at?: string
          date_of_service?: string
          id?: string
          invoice_id?: string
          note?: string | null
          patient_name?: string | null
          payer?: string
          provider?: string
          response?: Json | null
          timestamp?: string | null
        }
        Relationships: []
      }
      willow_logs_dev: {
        Row: {
          action: string | null
          charge: number | null
          date_of_service: string | null
          first_name: string | null
          id: string
          last_name: string | null
          lifecycle_id: number
          note: string | null
          patient_id: string
          payer: string | null
          provider: string | null
          response: Json | null
          timestamp: string | null
        }
        Insert: {
          action?: string | null
          charge?: number | null
          date_of_service?: string | null
          first_name?: string | null
          id: string
          last_name?: string | null
          lifecycle_id: number
          note?: string | null
          patient_id: string
          payer?: string | null
          provider?: string | null
          response?: Json | null
          timestamp?: string | null
        }
        Update: {
          action?: string | null
          charge?: number | null
          date_of_service?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          lifecycle_id?: number
          note?: string | null
          patient_id?: string
          payer?: string | null
          provider?: string | null
          response?: Json | null
          timestamp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "willow_logs_dev_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      zz_ra_archive_2: {
        Row: {
          billed_amount: number | null
          claim_id: string | null
          linker: string
          paid_amount: number | null
          patient_id: string | null
          patient_name: string
          patient_responsibility: number | null
          payee_id: string | null
          payer_claim_control: string | null
          payer_id: string | null
          payer_name: string | null
          payment_method: string | null
          service_date: number
          status: number
          total_adjustment: number | null
          trace_number: number | null
          transaction_date: number
        }
        Insert: {
          billed_amount?: number | null
          claim_id?: string | null
          linker?: string
          paid_amount?: number | null
          patient_id?: string | null
          patient_name: string
          patient_responsibility?: number | null
          payee_id?: string | null
          payer_claim_control?: string | null
          payer_id?: string | null
          payer_name?: string | null
          payment_method?: string | null
          service_date: number
          status: number
          total_adjustment?: number | null
          trace_number?: number | null
          transaction_date: number
        }
        Update: {
          billed_amount?: number | null
          claim_id?: string | null
          linker?: string
          paid_amount?: number | null
          patient_id?: string | null
          patient_name?: string
          patient_responsibility?: number | null
          payee_id?: string | null
          payer_claim_control?: string | null
          payer_id?: string | null
          payer_name?: string | null
          payment_method?: string | null
          service_date?: number
          status?: number
          total_adjustment?: number | null
          trace_number?: number | null
          transaction_date?: number
        }
        Relationships: []
      }
    }
    Views: {
      unique_payers: {
        Row: {
          payer_name: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      compare_cpt_modifiers: {
        Args: {
          json1: Json
          json2: Json
        }
        Returns: boolean
      }
      fetch_claims_with_services: {
        Args: {
          start_date: number
          end_date: number
        }
        Returns: {
          status: number
          payer_name: string
          transaction_date: number
          billed_amount: number
          paid_amount: number
          patient_name: string
          total_adjustment: number
          patient_responsibility: number
          linker: string
          service_date: number
          ra_service_lines: Json
        }[]
      }
      fetch_claims_with_services_by_patient: {
        Args: {
          start_date: number
          end_date: number
          patient_input_name: string
        }
        Returns: {
          status: number
          payer_name: string
          transaction_date: number
          billed_amount: number
          paid_amount: number
          patient_name: string
          total_adjustment: number
          patient_responsibility: number
          linker: string
          claim_id: string
          service_date: number
          patient_id: string
          ra_service_lines: Json
        }[]
      }
      fetch_claims_with_services_v2: {
        Args: {
          start_date: number
          end_date: number
        }
        Returns: {
          status: number
          payer_name: string
          transaction_date: number
          billed_amount: number
          paid_amount: number
          patient_name: string
          total_adjustment: number
          patient_responsibility: number
          linker: string
          claim_id: string
          service_date: number
          ra_service_lines: Json
        }[]
      }
      get_filtered_records:
        | {
            Args: {
              primarySortColumn: string
              sortOrder: string
              pageNumber?: number
              startDate?: number
              endDate?: number
              patientInputName?: string
              deniedStatus?: boolean
              inputPayerName?: Json
              startTransactionDate?: number
              endTransactionDate?: number
            }
            Returns: {
              claims: Json | null
              denied: boolean | null
              final_status: string | null
              id: number
              patientId: string | null
              patientName: string | null
              payerName: string | null
              remittances: number | null
              serviceDate: number
              totalBilled: number | null
              totalDenied: number | null
              totalPaid: number | null
              totalPatientResponsibility: number | null
              totalRecovered: number | null
            }[]
          }
        | {
            Args: {
              primarysortcolumn: string
              sortorder: string
              offset_value: number
              startdate?: string
              enddate?: string
              patientinputname?: string
              deniedstatus?: boolean
              inputpayername?: string
            }
            Returns: {
              id: number
              servicedate: string
              denied: boolean
              name: string
              payername: string
            }[]
          }
      get_lifecycles: {
        Args: {
          startDate?: number
          endDate?: number
        }
        Returns: {
          claims: Json | null
          denied: boolean | null
          final_status: string | null
          id: number
          patientId: string | null
          patientName: string | null
          payerName: string | null
          remittances: number | null
          serviceDate: number
          totalBilled: number | null
          totalDenied: number | null
          totalPaid: number | null
          totalPatientResponsibility: number | null
          totalRecovered: number | null
        }[]
      }
      get_lifecycles_v2:
        | {
            Args: {
              startDate?: number
              endDate?: number
              patient_name?: string
            }
            Returns: {
              claims: Json | null
              denied: boolean | null
              final_status: string | null
              id: number
              patientId: string | null
              patientName: string | null
              payerName: string | null
              remittances: number | null
              serviceDate: number
              totalBilled: number | null
              totalDenied: number | null
              totalPaid: number | null
              totalPatientResponsibility: number | null
              totalRecovered: number | null
            }[]
          }
        | {
            Args: {
              startDate?: number
              endDate?: number
              patient_name?: string
              payer_name?: string
            }
            Returns: {
              claims: Json | null
              denied: boolean | null
              final_status: string | null
              id: number
              patientId: string | null
              patientName: string | null
              payerName: string | null
              remittances: number | null
              serviceDate: number
              totalBilled: number | null
              totalDenied: number | null
              totalPaid: number | null
              totalPatientResponsibility: number | null
              totalRecovered: number | null
            }[]
          }
      get_matching_rows: {
        Args: {
          jsonb_input: Json
        }
        Returns: {
          id: string
          created_at: string
          patient_name: string
          service_date: number
          cpt_modifiers: Json
          paid_amount: number
        }[]
      }
      get_payer_details: {
        Args: {
          payer_substring: string
        }
        Returns: {
          claim_id: string
          status: number
          billed_amount: number
          paid_amount: number
          payer_claim_control: string
          transaction_date: number
          payer_id: string
          payee_id: string
          payment_method: string
          trace_number: number
          linker: string
          payer_name: string
          service_code: string
          billed_amount_service: number
          paid_amount_service: number
          adjustments: Json
          remarks: Json
        }[]
      }
      get_payments_by_cpt: {
        Args: {
          start_date: number
          end_date: number
          payers?: string[]
        }
        Returns: {
          cpt: string
          insurance_paid: number
          patient_paid: number
          count: number
          payers: string[]
        }[]
      }
      get_service_lines_by_payer:
        | {
            Args: {
              start_date: number
              end_date: number
              payer: string
            }
            Returns: {
              adjustments: Json | null
              billed_amount: number
              claim_id: string | null
              code_type: string | null
              coinsurance: number | null
              copay: number | null
              deductible: number | null
              id: string
              linker: string | null
              modifiers: Json | null
              paid_amount: number | null
              payer_claim_control: string
              payer_name: string | null
              procedure_code: string
              remarks: Json | null
              service_date: string | null
              total_pr: number | null
              trace_number: number | null
            }[]
          }
        | {
            Args: {
              start_date: string
              end_date: string
              payer: string
            }
            Returns: {
              adjustments: Json | null
              billed_amount: number
              claim_id: string | null
              code_type: string | null
              coinsurance: number | null
              copay: number | null
              deductible: number | null
              id: string
              linker: string | null
              modifiers: Json | null
              paid_amount: number | null
              payer_claim_control: string
              payer_name: string | null
              procedure_code: string
              remarks: Json | null
              service_date: string | null
              total_pr: number | null
              trace_number: number | null
            }[]
          }
        | {
            Args: {
              start_date: string
              end_date: string
              payer: string
            }
            Returns: {
              adjustments: Json | null
              billed_amount: number
              claim_id: string | null
              code_type: string | null
              coinsurance: number | null
              copay: number | null
              deductible: number | null
              id: string
              linker: string | null
              modifiers: Json | null
              paid_amount: number | null
              payer_claim_control: string
              payer_name: string | null
              procedure_code: string
              remarks: Json | null
              service_date: string | null
              total_pr: number | null
              trace_number: number | null
            }[]
          }
      get_service_lines_by_payer_and_date:
        | {
            Args: {
              start_date: string
              end_date: string
              payer: string
            }
            Returns: {
              adjustments: Json | null
              billed_amount: number
              claim_id: string | null
              code_type: string | null
              coinsurance: number | null
              copay: number | null
              deductible: number | null
              id: string
              linker: string | null
              modifiers: Json | null
              paid_amount: number | null
              payer_claim_control: string
              payer_name: string | null
              procedure_code: string
              remarks: Json | null
              service_date: string | null
              total_pr: number | null
              trace_number: number | null
            }[]
          }
        | {
            Args: {
              start_date: string
              end_date: string
              payer: string
            }
            Returns: {
              adjustments: Json | null
              billed_amount: number
              claim_id: string | null
              code_type: string | null
              coinsurance: number | null
              copay: number | null
              deductible: number | null
              id: string
              linker: string | null
              modifiers: Json | null
              paid_amount: number | null
              payer_claim_control: string
              payer_name: string | null
              procedure_code: string
              remarks: Json | null
              service_date: string | null
              total_pr: number | null
              trace_number: number | null
            }[]
          }
      insert_resident_with_diagnoses: {
        Args: {
          p_resident: Json
          p_diagnoses: Json
        }
        Returns: Json
      }
      match_cpt_modifiers: {
        Args: {
          json_input: Json
        }
        Returns: {
          cpt_modifiers: Json | null
          created_at: string
          id: string
          paid_amount: number | null
          patient_name: string | null
          service_date: number | null
        }[]
      }
      match_cpt_modifiers_underpayments: {
        Args: {
          json_input: Json
          payer_group_name_input: string
        }
        Returns: {
          cpt_modifiers: Json | null
          created_at: string
          hash_id: string | null
          id: string
          linker: string | null
          paid_amount: number | null
          patient_name: string | null
          payer_group_name: string | null
          payer_name: string | null
          service_date: number | null
        }[]
      }
      remove_duplicate_lifecycle_entries: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (PublicSchema["Tables"] & PublicSchema["Views"])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
      Database[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (PublicSchema["Tables"] &
        PublicSchema["Views"])
    ? (PublicSchema["Tables"] &
        PublicSchema["Views"])[PublicTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof PublicSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : PublicEnumNameOrOptions extends keyof PublicSchema["Enums"]
    ? PublicSchema["Enums"][PublicEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof PublicSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof PublicSchema["CompositeTypes"]
    ? PublicSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never
