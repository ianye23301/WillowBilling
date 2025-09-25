import { useState, useEffect } from 'react'
import { toast } from 'sonner'

interface TwilioCallProps {
  phoneNumber: string
  patientName: string
  message: string
}

type CallStatus = 'queued' | 'ringing' | 'in-progress' | 'completed' | 'failed' | 'busy' | 'no-answer' | null

export function useTwilioCall() {
  const [isCallInProgress, setIsCallInProgress] = useState(false)
  const [callSid, setCallSid] = useState<string | null>(null)
  const [callStatus, setCallStatus] = useState<string | null>(null)

  const makeCall = async ({ phoneNumber, patientName, message }: TwilioCallProps) => {
    // Add guard to prevent multiple calls
    if (isCallInProgress) return;
    
    let pollInterval: NodeJS.Timeout;
    
    try {
      setIsCallInProgress(true)
      setCallStatus('queued')
      
      const response = await fetch('/api/twilio', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phoneNumber,
          patientName,
          message,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to initiate call')
      }

      setCallSid(data.callSid)
      setCallStatus(data.status)
      toast.success('Call initiated successfully')
      
      // Start polling for status updates
      pollInterval = setInterval(async () => {
        try {
          const statusResponse = await fetch(`/api/twilio/status/${data.callSid}`)
          const statusData = await statusResponse.json()
          setCallStatus(statusData.status)
          
          if (['completed', 'failed', 'busy', 'no-answer'].includes(statusData.status)) {
            clearInterval(pollInterval)
          }
        } catch (error) {
          console.error('Failed to fetch call status:', error)
          clearInterval(pollInterval)
        }
      }, 2000)

      return data.callSid
    } catch (error) {
      setCallStatus('failed')
      toast.error('Failed to initiate call')
      throw error
    } finally {
      setIsCallInProgress(false)
    }
  }

  return {
    makeCall,
    isCallInProgress,
    callSid,
    callStatus,
  }
}
