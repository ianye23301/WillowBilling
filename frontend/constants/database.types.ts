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
      users: {
        Row: {
          created_at: string
          email: string
          facility: string
          first_name: string
          id: string
          last_name: string
        }
        Insert: {
          created_at?: string
          email: string
          facility: string
          first_name: string
          id: string
          last_name: string
        }
        Update: {
          created_at?: string
          email?: string
          facility?: string
          first_name?: string
          id?: string
          last_name?: string
        }
        Relationships: []
      }
      willow_claims: {
        Row: {
          charge: number
          date_of_service: string
          id: string
          invoice_id: number | null
          patient_id: string
          payer: string
          provider: string
          stage: Database["public"]["Enums"]["stage_enum"]
        }
        Insert: {
          charge: number
          date_of_service: string
          id: string
          invoice_id?: number | null
          patient_id: string
          payer: string
          provider: string
          stage: Database["public"]["Enums"]["stage_enum"]
        }
        Update: {
          charge?: number
          date_of_service?: string
          id?: string
          invoice_id?: number | null
          patient_id?: string
          payer?: string
          provider?: string
          stage?: Database["public"]["Enums"]["stage_enum"]
        }
        Relationships: [
          {
            foreignKeyName: "willow_claims_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "willow_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      willow_logs: {
        Row: {
          claim_id: string
          id: string
          note: string | null
          stage: Database["public"]["Enums"]["stage_enum"]
          transaction_date: string
        }
        Insert: {
          claim_id: string
          id: string
          note?: string | null
          stage: Database["public"]["Enums"]["stage_enum"]
          transaction_date: string
        }
        Update: {
          claim_id?: string
          id?: string
          note?: string | null
          stage?: Database["public"]["Enums"]["stage_enum"]
          transaction_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "willow_logs_claim_id_fkey"
            columns: ["claim_id"]
            isOneToOne: false
            referencedRelation: "willow_claims"
            referencedColumns: ["id"]
          },
        ]
      }
      willow_patients: {
        Row: {
          created_at: string
          date_of_birth: string | null
          email: string
          first_name: string
          id: string
          last_name: string
          phone_number: string | null
        }
        Insert: {
          created_at?: string
          date_of_birth?: string | null
          email: string
          first_name: string
          id?: string
          last_name: string
          phone_number?: string | null
        }
        Update: {
          created_at?: string
          date_of_birth?: string | null
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          phone_number?: string | null
        }
        Relationships: []
      }
      willow_payments: {
        Row: {
          claim_id: string
          due_amount: number | null
          id: string
          last_reminded: string | null
          paid_amount: number | null
          payment_date: string | null
          reminder_count: number
          status: Database["public"]["Enums"]["payment_status"]
          stripe_invoice_url: string | null
        }
        Insert: {
          claim_id: string
          due_amount?: number | null
          id: string
          last_reminded?: string | null
          paid_amount?: number | null
          payment_date?: string | null
          reminder_count: number
          status: Database["public"]["Enums"]["payment_status"]
          stripe_invoice_url?: string | null
        }
        Update: {
          claim_id?: string
          due_amount?: number | null
          id?: string
          last_reminded?: string | null
          paid_amount?: number | null
          payment_date?: string | null
          reminder_count?: number
          status?: Database["public"]["Enums"]["payment_status"]
          stripe_invoice_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "willow_payments_claim_id_fkey"
            columns: ["claim_id"]
            isOneToOne: false
            referencedRelation: "willow_claims"
            referencedColumns: ["id"]
          },
        ]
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
      get_filtered_records: {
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
      get_service_lines_by_payer: {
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
    }
    Enums: {
      payment_status: "partial" | "paid" | "unpaid"
      stage_enum:
        | "superbill-received"
        | "claim-submitted"
        | "claim-rejected"
        | "claim-denied"
        | "claim-resubmitted"
        | "claim-appealed"
        | "claim-approved"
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
