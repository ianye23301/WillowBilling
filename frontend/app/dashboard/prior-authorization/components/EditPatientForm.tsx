import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { PriorAuthPatient } from "../mock-data"
import { Sparkles } from "lucide-react"
import { useState } from "react"
import { mockPriorAuthPatients } from "../mock-data"
import { LoadingOverlay } from "@/components/LoadingOverlay"
interface EditPatientFormProps {
  patient: PriorAuthPatient
  onPatientChange: (field: keyof PriorAuthPatient, value: any) => void
}

export function EditPatientForm({ patient, onPatientChange }: EditPatientFormProps) {
  const [isLoading, setIsLoading] = useState(false)

  const handleFetchFromEHR = async () => {
    setIsLoading(true)
    await new Promise(resolve => setTimeout(resolve, 2000)) // Simulate API call
    
    // Reset fields to mock data values
    const mockPatient = mockPriorAuthPatients.find(p => p.id === patient.id)
    if (mockPatient) {
      // Define all fields to reset, excluding id and submission-related fields
      const fields: (keyof PriorAuthPatient)[] = [
        'first_name',
        'last_name',
        'email',
        'phone_number',
        'date_of_birth',
        'insurance_provider',
        'insurance_id',
        'procedure_code',
        'diagnosis_code',
        'payer_specific_plan',
        'provider_npi',
        'medical_notes',
        'diagnosis_description',
        'procedure_description',
        'clinical_indications',
        'requested_service_date',
        'supporting_documents',
        'estimated_cost',
        'urgency_level'
      ]
      
      fields.forEach(field => {
        onPatientChange(field, mockPatient[field])
      })

      toast.success("Patient information fetched from EHR", {
        description: "All fields have been updated with the latest data",
        duration: 2000
      })
    } else {
      toast.error("Failed to fetch patient data", {
        description: "Patient not found in EHR system",
        duration: 2000
      })
    }

    setIsLoading(false)
  }

  return (
    <div className="space-y-6 py-4">
      {/* Loading Overlay */}
      {isLoading && <LoadingOverlay contained = {true}/>}

      {/* Fetch from EHR Button */}
      <Button
        onClick={handleFetchFromEHR}
        disabled={isLoading}
        className="w-full"
        variant="outline"
      >
        <Sparkles className="mr-2 h-4 w-4" />
        Fetch from EHR
      </Button>

      {/* Patient Information */}
      <div className="space-y-2">
        <Label>Patient Information</Label>
        <div className="grid grid-cols-2 gap-2">
          <Input 
            value={patient.first_name}
            onChange={(e) => onPatientChange('first_name', e.target.value)}
            placeholder="First Name"
          />
          <Input 
            value={patient.last_name}
            onChange={(e) => onPatientChange('last_name', e.target.value)}
            placeholder="Last Name"
          />
        </div>
      </div>

      {/* Insurance Details - Reorganized to one line */}
      <div className="space-y-2">
        <Label>Insurance Details</Label>
        <div className="grid grid-cols-3 gap-2">
          <Input 
            value={patient.insurance_provider}
            onChange={(e) => onPatientChange('insurance_provider', e.target.value)}
            placeholder="Insurance Provider"
          />
          <Input 
            value={patient.payer_specific_plan}
            onChange={(e) => onPatientChange('payer_specific_plan', e.target.value)}
            placeholder="Plan"
          />
          <Input 
            value={patient.insurance_id}
            onChange={(e) => onPatientChange('insurance_id', e.target.value)}
            placeholder="ID"
          />
        </div>
      </div>

      {/* Clinical Information - Reorganized */}
      <div className="space-y-2">
        <Label>Clinical Information</Label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Input 
              value={patient.diagnosis_code}
              onChange={(e) => onPatientChange('diagnosis_code', e.target.value)}
              placeholder="Diagnosis Code"
              className="mb-2"
            />
            <Textarea 
              value={patient.diagnosis_description}
              onChange={(e) => onPatientChange('diagnosis_description', e.target.value)}
              placeholder="Diagnosis Description"
              className="h-24"
            />
          </div>
          <div>
            <Input 
              value={patient.procedure_code}
              onChange={(e) => onPatientChange('procedure_code', e.target.value)}
              placeholder="Procedure Codes (comma separated)"
              className="mb-2"
            />
            <Textarea 
              value={patient.procedure_description}
              onChange={(e) => onPatientChange('procedure_description', e.target.value)}
              placeholder="Procedure Descriptions"
              className="h-24"
            />
          </div>
        </div>
      </div>

      {/* Provider and Urgency - Combined in one row */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Provider NPI</Label>
          <Input 
            value={patient.provider_npi}
            onChange={(e) => onPatientChange('provider_npi', e.target.value)}
            placeholder="Provider NPI"
          />
        </div>
        <div className="space-y-2">
          <Label>Urgency Level</Label>
          <Select 
            value={patient.urgency_level}
            onValueChange={(value) => onPatientChange('urgency_level', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select urgency level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Notes Section */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Medical Notes</Label>
          <Textarea 
            value={patient.medical_notes.join('\n')}
            onChange={(e) => onPatientChange('medical_notes', e.target.value.split('\n'))}
            placeholder="Enter medical notes (one per line)"
            className="h-32"
          />
        </div>
        <div className="space-y-2">
          <Label>Clinical Indications</Label>
          <Textarea 
            value={patient.clinical_indications.join('\n')}
            onChange={(e) => onPatientChange('clinical_indications', e.target.value.split('\n'))}
            placeholder="Enter clinical indications (one per line)"
            className="h-32"
          />
        </div>
      </div>

      {/* Supporting Documents */}
      <div className="space-y-2">
        <Label>Supporting Documents</Label>
        <div className="border rounded p-4">
          {patient.supporting_documents.length > 0 ? (
            <div className="space-y-2 mb-2">
              {patient.supporting_documents.map((doc, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <span className="font-medium font-normal text-sm">{doc.type}</span>
                  <span className="text-muted-foreground">
                    {new Date(doc.date_added).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground mb-2">No documents uploaded</p>
          )}
          <Button 
            variant="outline" 
            className="w-full"
            onClick={() => toast.info("Document upload functionality coming soon")}
          >
            Add Document
          </Button>
        </div>
      </div>
    </div>
  )
} 