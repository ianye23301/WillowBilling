import { Sheet, SheetContent } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { Loader2 } from "lucide-react"

interface TranscriptViewerProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  transcript: string[]
}

export function TranscriptViewer({ isOpen, onOpenChange, transcript }: TranscriptViewerProps) {
  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent 
        side="right" 
        className="p-0 w-full h-full"
      >
        <div className="flex flex-col h-full w-full">
          <div className="px-3 h-12 border-b dark:bg-slate-800 flex items-center">
            <div className="flex items-center space-x-2">
              <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm font-medium">Mocked Transcript (beta)</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-2 space-y-3">
            {transcript.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-500">
                <Loader2 className="h-8 w-8 animate-spin mb-2" />
                <p className="text-sm">Waiting for call to begin...</p>
              </div>
            ) : (
              transcript.map((line, i) => {
                const [speaker, ...messageParts] = line.split(': ')
                const message = messageParts.join(': ')
                const isAgent = speaker === 'Agent'

                return (
                  <div 
                    key={i} 
                    className={cn(
                      "flex flex-col space-y-0.5",
                      isAgent ? "items-end" : "items-start"
                    )}
                  >
                    <span className="text-xs text-slate-500 font-medium px-1">
                      {speaker}
                    </span>
                    <div className={cn(
                      "rounded-lg px-3 py-1.5 max-w-[80%] text-sm",
                      isAgent 
                        ? "bg-blue-500 text-white" 
                        : "bg-white dark:bg-slate-800 border"
                    )}>
                      {message}
                    </div>
                  </div>
                )
              })
            )}
          </div>

          {transcript.length > 0 && (
            <div className="h-8 border-t bg-white dark:bg-slate-800 flex items-center justify-center">
              <div className="flex items-center space-x-2 text-xs text-slate-500">
                <Loader2 className="h-3 w-3 animate-spin" />
                <span>Recording in progress...</span>
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
} 