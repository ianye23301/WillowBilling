"use client"
import { Button } from "@/components/ui/button"
import { ChevronRight } from "lucide-react"
import { useRouter } from "next/navigation";
export default function ViewButton({ url }: { url: string }) { 
    const router = useRouter();
    return ( 
        <Button variant="ghost" className="text-sm text-[#8271EB] hover:text-[#8271EB] hover:bg-transparent group" onClick= {() => router.push(url)}>
        View
        <ChevronRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
      </Button>
    )
}