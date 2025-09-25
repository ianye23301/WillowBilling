import { Button } from "@/components/ui/button"
import { Send, X } from "lucide-react"
import { toast } from "sonner"
import { PriorAuthPatient } from "../mock-data"
import { getSubmissionType } from "../functions"

interface BulkActionBarProps {
  selectedRows: string[]
  patients: PriorAuthPatient[]
  setPatients: React.Dispatch<React.SetStateAction<PriorAuthPatient[]>>
  setSelectedRows: (rows: string[]) => void
}

export function BulkActionBar({ selectedRows, patients, setPatients, setSelectedRows }: BulkActionBarProps) {
  if (selectedRows.length === 0) return null

  const handleBulkSubmit = async () => {
    toast.promise(
      new Promise(resolve => setTimeout(resolve, 2000)),
      {
        loading: 'Processing prior authorizations...',
        success: () => {
          // Update all selected patients to pending status with appropriate submission type
          setPatients((prev: PriorAuthPatient[]) => prev.map(p => {
            if (selectedRows.includes(p.id) && p.prior_auth_status === 'not_started') {
              const submissionType = getSubmissionType(p.insurance_provider, p.payer_specific_plan) as PriorAuthPatient['submission_type']
              return { 
                ...p, 
                prior_auth_status: 'pending' as const,
                submission_type: submissionType
              }
            }
            return p
          }))
          
          // Get counts for different submission types
          const updatedPatients = patients.filter(p => 
            selectedRows.includes(p.id) && 
            p.prior_auth_status === 'not_started'
          )
          const callCount = updatedPatients.filter(p => 
            getSubmissionType(p.insurance_provider, p.payer_specific_plan) === 'call'
          ).length
          const formCount = updatedPatients.filter(p => 
            getSubmissionType(p.insurance_provider, p.payer_specific_plan) === 'form'
          ).length

          setSelectedRows([]) // Clear selection after submission
          return `Processed ${callCount} calls and ${formCount} forms successfully!`
        },
        error: 'Failed to process prior authorizations'
      }
    )
  }

  // Get counts for the button label
  const selectedPatients = patients.filter(p => 
    selectedRows.includes(p.id) && 
    p.prior_auth_status === 'not_started'
  )
  const callCount = selectedPatients.filter(p => 
    getSubmissionType(p.insurance_provider, p.payer_specific_plan) === 'call'
  ).length
  const formCount = selectedPatients.filter(p => 
    getSubmissionType(p.insurance_provider, p.payer_specific_plan) === 'form'
  ).length

  return (
    <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-purple-100 rounded-lg shadow-lg px-4 py-2 flex items-center gap-4">
      <div className="text-sm text-purple-900 font-medium">
        {selectedRows.length} selected ({callCount} calls, {formCount} forms)
      </div>
      <div className="h-4 w-px bg-purple-200" />
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={handleBulkSubmit}
      >
        <Send className="h-4 w-4 mr-2" />
        Process All
      </Button>
      <Button variant="ghost" size="sm" onClick={() => setSelectedRows([])}>
        <X className="h-4 w-4" />
      </Button>
    </div>
  )
} 