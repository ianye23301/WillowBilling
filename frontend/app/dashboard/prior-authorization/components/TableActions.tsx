"use client"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { 
  MoreHorizontal, 
  Edit, 
  Send, 
  FileText, 
  Phone, 
  ListChecks, 
  Download 
} from "lucide-react"
import { toast } from "sonner"
import { PriorAuthPatient, PriorAuthStatus } from "../mock-data"
import { getSubmissionType, getSubmissionLabel } from "../functions"
import { CallHandler } from "./CallHandler"
import { useState } from "react"

interface TableActionsProps {
  patient: PriorAuthPatient
  onEdit: (patient: PriorAuthPatient) => void
  setPatients: React.Dispatch<React.SetStateAction<PriorAuthPatient[]>>
}

export function TableActions({ patient, onEdit, setPatients }: TableActionsProps) {
  const [isCallActive, setIsCallActive] = useState(false)

  
// This is the online Selenium.
  const handleFormSubmission = () => {
    toast.promise(
      new Promise(resolve => setTimeout(resolve, 2000)),
      {
        loading: "Submitting prior authorization form...",
        success: () => {
          const updatedPatient = { 
            ...patient, 
            prior_auth_status: 'pending' as PriorAuthStatus,
            submission_type: 'form' as const
          }
          setPatients(prev => prev.map(p => 
            p.id === patient.id ? updatedPatient : p
          ))
          return `Prior auth form submitted successfully!`
        },
        error: "Failed to submit prior authorization form"
      }
    )
  }

//   This is the phone call sync.
  const handlePhoneSubmission = async () => {
    console.log("Patient is: ", patient)
    toast.promise(
      (async () => {
        // First initiate the Twilio call
        const callResponse = await fetch('/api/calls', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ patientData: JSON.stringify(patient) })
        })

        if (!callResponse.ok) {
          throw new Error('Failed to initiate call')
        }

        // Then update the patient status
        const updatedPatient = { 
          ...patient, 
          prior_auth_status: 'pending' as PriorAuthStatus,
          submission_type: 'call' as const
        }
        
        setPatients(prev => prev.map(p => 
          p.id === patient.id ? updatedPatient : p
        ))
        setIsCallActive(true)

        return 'Prior auth call initiated successfully!'
      })(),
      {
        loading: "Initiating prior authorization call...",
        success: (message) => message,
        error: "Failed to initiate prior authorization call"
      }
    )
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <div>
            <MoreHorizontal className="h-4 w-4" />
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {patient.prior_auth_status === 'not_started' ? (
          <>
            <DropdownMenuItem onClick={() => onEdit(patient)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => {
              const submissionType = getSubmissionType(patient.insurance_provider, patient.payer_specific_plan)
              submissionType === 'call' ? handlePhoneSubmission() : handleFormSubmission()
            }}>
              <Send className="mr-2 h-4 w-4" />
              {getSubmissionLabel(getSubmissionType(patient.insurance_provider, patient.payer_specific_plan)).buttonText}
            </DropdownMenuItem>
          </>
        ) : (
          <>
            {patient.submission_type === 'call' ? (
              <>
              <DropdownMenuItem onClick={() => onEdit(patient)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
                            <CallHandler 
                patientId={patient.id} 
                isCallActive={isCallActive} 
              />



              </>

              
            ) : (
              <>
                {/* <DropdownMenuItem onClick={() => {
                  toast.info("Viewing submission steps...")
                }}>
                  <ListChecks className="mr-2 h-4 w-4" />
                  View Steps
                </DropdownMenuItem> */}
                <DropdownMenuItem onClick={() => onEdit(patient)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            
                <DropdownMenuItem onClick={() => {
                  toast.error("Not available yet. Please wait for agent to complete task...")
                }}>
                  <Download className="mr-2 h-4 w-4" />
                  Download Form
                </DropdownMenuItem>
              </>
            )}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
} 