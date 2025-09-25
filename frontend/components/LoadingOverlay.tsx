import { Loader2 } from "lucide-react"

interface LoadingOverlayProps {
  contained?: boolean
  className?: string
}

export function LoadingOverlay({ contained = false, className = "" }: LoadingOverlayProps) {
  return (
    <div 
      className={`
        ${contained ? 'absolute' : 'fixed'} 
        inset-0 
        bg-background/50 
        z-50 
        flex 
        items-center 
        justify-center
        ${className}
      `}
    >
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  )
}