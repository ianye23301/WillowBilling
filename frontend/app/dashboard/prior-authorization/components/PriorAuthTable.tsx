import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { ChevronUp, ChevronDown } from "lucide-react"
import { PriorAuthPatient } from "../mock-data"
import { TableActions } from "./TableActions"
import { TextShimmer } from "@/components/core/text-shimmer"

interface PriorAuthTableProps {
  patients: PriorAuthPatient[]
  selectedRows: string[]
  onSelectRow: (id: string, checked: boolean) => void
  onSelectAll: (checked: boolean) => void
  onEdit: (patient: PriorAuthPatient) => void
  setPatients: React.Dispatch<React.SetStateAction<PriorAuthPatient[]>>
  sort: {
    key: keyof PriorAuthPatient | null
    direction: 'asc' | 'desc' | null
  }
  onSort: (key: keyof PriorAuthPatient) => void
}

export function PriorAuthTable({ 
  patients, 
  selectedRows, 
  onSelectRow, 
  onSelectAll,
  onEdit,
  setPatients,
  sort,
  onSort
}: PriorAuthTableProps) {
  const getDueDateStatus = (dueDate: string) => {
    const today = new Date()
    const due = new Date(dueDate)
    const diffDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    
    if (diffDays < 0) return 'overdue'
    if (diffDays <= 3) return 'urgent'
    if (diffDays <= 7) return 'soon'
    return 'normal'
  }

  const renderText = (text: string, patient: PriorAuthPatient) => {
    if (patient.prior_auth_status === 'pending') {
      return <TextShimmer>{text}</TextShimmer>
    }
    return text
  }


  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12">
            <Checkbox 
              checked={selectedRows.length === patients.length}
              onCheckedChange={onSelectAll}
            />
          </TableHead>
          <TableHead onClick={() => onSort('last_name')} className="cursor-pointer">
            Patient
            {sort.key === 'last_name' && (
              sort.direction === 'asc' ? <ChevronUp className="inline h-4 w-4" /> : <ChevronDown className="inline h-4 w-4" />
            )}
          </TableHead>
          <TableHead onClick={() => onSort('insurance_provider')} className="cursor-pointer">
            Insurance
            {sort.key === 'insurance_provider' && (
              sort.direction === 'asc' ? <ChevronUp className="inline h-4 w-4" /> : <ChevronDown className="inline h-4 w-4" />
            )}
          </TableHead>
          <TableHead onClick={() => onSort('prior_auth_due_date')} className="cursor-pointer">
            Appointment Date
            {sort.key === 'prior_auth_due_date' && (
              sort.direction === 'asc' ? <ChevronUp className="inline h-4 w-4" /> : <ChevronDown className="inline h-4 w-4" />
            )}
          </TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Urgency</TableHead>
          <TableHead>Codes</TableHead>
          <TableHead className="w-12"></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {patients.map((patient) => (
          <TableRow key={patient.id}>
            <TableCell>
              <Checkbox
                checked={selectedRows.includes(patient.id)}
                onCheckedChange={(checked) => {
                  onSelectRow(patient.id, checked as boolean)
                }}
              />
            </TableCell>
            <TableCell>
              <div className="font-medium">{patient.first_name} {patient.last_name}</div>
              <div className="text-sm text-muted-foreground">{patient.email}</div>
            </TableCell>
            <TableCell>
              <div>{patient.insurance_provider}</div>
              <div className="text-sm text-muted-foreground">{patient.payer_specific_plan}</div>
            </TableCell>
            <TableCell>
              <div className={`flex items-center gap-2 ${
                getDueDateStatus(patient.prior_auth_due_date) === 'overdue'
                  ? 'text-red-600 font-medium'
                  : getDueDateStatus(patient.prior_auth_due_date) === 'urgent'
                  ? 'text-orange-600 font-medium'
                  : getDueDateStatus(patient.prior_auth_due_date) === 'soon'
                  ? 'text-yellow-600'
                  : ''
              }`}>
                <span>
                  {new Date(patient.prior_auth_due_date).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                  {getDueDateStatus(patient.prior_auth_due_date) === 'overdue' && (
                    <span className="ml-2 text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded-full">
                      Overdue
                    </span>
                  )}
                  {getDueDateStatus(patient.prior_auth_due_date) === 'urgent' && (
                    <span className="ml-2 text-xs bg-orange-100 text-orange-800 px-2 py-0.5 rounded-full">
                      Urgent
                    </span>
                  )}
                  {getDueDateStatus(patient.prior_auth_due_date) === 'soon' && (
                    <span className="ml-2 text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full">
                      Due Soon
                    </span>
                  )}
                </span>
              </div>
            </TableCell>
            <TableCell>
              <div className={`px-2 py-1 rounded-full text-xs inline-block ${
                patient.prior_auth_status === "approved" 
                  ? "bg-green-100 text-green-800"
                  : patient.prior_auth_status === "denied"
                  ? "bg-red-100 text-red-800"
                  : patient.prior_auth_status === "submitted"
                  ? "bg-blue-100 text-blue-800"
                  : patient.prior_auth_status === "pending"
                  ? "bg-yellow-100 text-yellow-800"
                  : "bg-gray-100 text-gray-800"
              }`}>
                {patient.prior_auth_status === "pending" ? (
                  <TextShimmer duration={2} spread={1.5}>
                    {patient.prior_auth_status.charAt(0).toUpperCase() + patient.prior_auth_status.slice(1)}
                  </TextShimmer>
                ) : (
                  patient.prior_auth_status === "not_started"
                    ? "Not Started"
                    : patient.prior_auth_status.charAt(0).toUpperCase() + patient.prior_auth_status.slice(1)
                )}
              </div>
            </TableCell>
            <TableCell>
              <span className={`px-2 py-1 rounded-full text-xs ${
                patient.urgency_level === "high" 
                  ? "bg-red-100 text-red-800"
                  : patient.urgency_level === "medium"
                  ? "bg-yellow-100 text-yellow-800"
                  : "bg-green-100 text-green-800"
              }`}>
                {patient.urgency_level.charAt(0).toUpperCase() + patient.urgency_level.slice(1)}
              </span>
            </TableCell>
            <TableCell>
              <div>Dx: {patient.diagnosis_code}</div>
              <div className="text-sm text-muted-foreground">CPT: {patient.procedure_code}</div>
            </TableCell>
            <TableCell>
              <TableActions 
                patient={patient}
                onEdit={onEdit}
                setPatients={setPatients}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
} 