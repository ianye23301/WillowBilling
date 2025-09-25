"use client"
import { useEffect, useState } from "react"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { SupabasePatient, SupabaseClaim } from "./temp-types"
import { createClient } from "@/utils/supabase/client"
import { toast } from "sonner"

interface ClaimSelectorProps { 
    callback: (claim: SupabaseClaim | null) => void; 
    patient: SupabasePatient;
}

export default function ClaimSelector ({ callback, patient }: ClaimSelectorProps) { 
    const supabase = createClient() 
    const [allClaims, setAllClaims ] = useState<SupabaseClaim[] | null>(null)
    const [newClaimData, setNewClaimData] = useState({
        date_of_service: "",
        payer: "",
        provider: "",
        charge: ""
    })
    
    useEffect(() => {
        const fetchClaims = async () => { 
            const { data, error } = await supabase.from("willow_claims" as string).select("*").eq("patient_id", patient.id)
            setAllClaims(data)
        }
        fetchClaims()

    }, [patient.id, supabase])

    const setChosenClaimID = (claimId: string) => { 
        const selectedClaim = allClaims?.find(claim => claim.id === claimId) || null;
        callback(selectedClaim);
    }
    
    return ( 
        <div className="flex flex-col space-y-4 mb-8 w-full justify-between">
            <div className="flex space-y-4 justify-between flex-col">
                {allClaims && allClaims.length > 0 ? (
                    <Select onValueChange={setChosenClaimID}>
                        <SelectTrigger className="w-[300px]">
                            <SelectValue placeholder="Select an existing claim" />
                        </SelectTrigger>
                        <SelectContent>
                            {allClaims.map((current) => (
                                <SelectItem key={current.id} value={current.id}>
                                    Date: {new Date(current.date_of_service).toLocaleDateString()} | 
                                    Charge: ${current.charge} | 
                                    Provider: {current.provider}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                ) : (
                    <p className="italic">No existing claims found.</p>
                )}
            </div>
        </div>
    )
}
