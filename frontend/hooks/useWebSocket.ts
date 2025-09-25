import { useEffect, useRef } from 'react'

interface UseWebSocketProps {
  url: string
  onMessage: (message: string) => void
}

export function useWebSocket({ url, onMessage }: UseWebSocketProps) {
  const intervalRef = useRef<NodeJS.Timeout>()

  const connect = () => {
    // Mock WebSocket connection with setInterval
    intervalRef.current = setInterval(() => {
      const mockMessages = [
        "Agent: Hello, I'm calling regarding a prior authorization request...",
        "Representative: Yes, I can help you with that. Can you provide the patient's information?",
        "Agent: The patient's name is...",
        "Representative: Thank you, let me look that up...",
        // Add more mock messages as needed
      ]
      
      const randomMessage = mockMessages[Math.floor(Math.random() * mockMessages.length)]
      onMessage(randomMessage)
    }, 3000) // New message every 3 seconds
  }

  const disconnect = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }
  }

  useEffect(() => {
    return () => disconnect()
  }, [])

  return { connect, disconnect }
} 