import { useState, useCallback, useEffect } from "react"
import { useWebSocket } from "@/hooks/useWebSocket"
import { TranscriptViewer } from "./TranscriptViewer"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { FileText, Phone } from "lucide-react"
import { toast } from "sonner"

interface CallHandlerProps {
  patientId: string
  isCallActive: boolean
}

export function CallHandler({ patientId, isCallActive }: CallHandlerProps) {
  const [transcript, setTranscript] = useState<string[]>([])
  const [isTranscriptOpen, setIsTranscriptOpen] = useState(false)

  const onMessage = useCallback((message: string) => {
    setTranscript(prev => [...prev, message])
  }, [])

  const { connect, disconnect } = useWebSocket({
    url: `wss://api.example.com/calls/${patientId}`,
    onMessage
  })

  // Connect when call is initiated
  useEffect(() => {
    if (isCallActive) {
      connect()
    }
    return () => disconnect()
  }, [isCallActive, connect, disconnect])

  return (
    <>
      <DropdownMenuItem onSelect={(e) => {
        e.preventDefault()
        setIsTranscriptOpen(true)
      }}>
        <FileText className="mr-2 h-4 w-4" />
        View Transcript ({transcript.length})
      </DropdownMenuItem>
      <DropdownMenuItem disabled onSelect={(e) => {
        e.preventDefault()
        toast.info("Joining active call...")
      }}>
        <Phone className="mr-2 h-4 w-4" />
        Join Call
      </DropdownMenuItem>
      <TranscriptViewer 
        isOpen={isTranscriptOpen}
        onOpenChange={setIsTranscriptOpen}
        transcript={transcript}
      />
    </>
  )
} 