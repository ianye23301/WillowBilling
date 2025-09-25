import { useState, useEffect, useRef } from 'react'
import { TextShimmer } from "@/components/core/text-shimmer"
import { useTwilioCall } from '../hooks/use-twilio-call'

interface PhoneCallSimulationProps {
  patientName: string
  phoneNumber: string
  onComplete: () => void
}


export function PhoneCallSimulation({ patientName, phoneNumber, onComplete }: PhoneCallSimulationProps) {
  const { makeCall, callStatus } = useTwilioCall()
  const [hasInitiatedCall, setHasInitiatedCall] = useState(false)
  const callInitiatedRef = useRef(false)  // Add ref to track call initiation

  const statusMessages = {
    'queued': 'Initializing call...',
    'ringing': 'Phone is ringing...',
    'in-progress': 'Call connected, playing message...',
    'completed': 'Call completed successfully',
    'failed': 'Call failed',
    'busy': 'Line is busy',
    'no-answer': 'No answer',
  }

  type CallStatus = keyof typeof statusMessages;

  useEffect(() => {
    const initiateCall = async () => {
      // Check both state and ref
      if (hasInitiatedCall || callInitiatedRef.current) return
      
      // Set ref immediately to prevent race conditions
      callInitiatedRef.current = true
      
      try {
        setHasInitiatedCall(true)
        await makeCall({
          phoneNumber,
          patientName,
          message: "This is a reminder about your outstanding balance. Please contact our office to arrange payment.",
        })
      } catch (error) {
        console.error('Call failed:', error)
        onComplete()
      }
    }

    initiateCall()

    return () => {
      callInitiatedRef.current = true  // Ensure cleanup prevents new calls
    }
  }, [makeCall, onComplete, patientName, phoneNumber, hasInitiatedCall])

  useEffect(() => {
    // Complete the component when call reaches terminal state
    if (['completed', 'failed', 'busy', 'no-answer'].includes(callStatus as string)) {
      setTimeout(onComplete, 2000) // Give user time to see final status
    }
  }, [callStatus, onComplete])

  return <TextShimmer className="whitespace-nowrap">
    {callStatus ? statusMessages[callStatus as CallStatus] : 'Initializing...'}
  </TextShimmer>
}
