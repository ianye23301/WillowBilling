"use client"
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SupabasePatient } from "./temp-types";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client"

interface NewClaimFormProps {
  patient: SupabasePatient;
}

export default function NewClaimForm({ patient }: NewClaimFormProps) {
    const supabase = createClient()
  const [newClaimData, setNewClaimData] = useState({
    date_of_service: "",
    payer: "",
    provider: "",
    charge: "",
    invoice_id: "",  // Added this line
  });

  const handleNewClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("New claim data:", newClaimData);

    const uploadData = {
        id: crypto.randomUUID(),
        patient_id: patient.id, 
        ...newClaimData,
        stage: "superbill-received"
    }

    const { data, error } = await supabase.from("willow_claims" as string).insert(uploadData)
    const { data: dataLogs, error: errorLogs } = await supabase.from("willow_logs").insert({ 
        id: crypto.randomUUID(),
        claim_id: uploadData.id, 
        transaction_date: uploadData.date_of_service, 
        stage: uploadData.stage
    })
    if (errorLogs) { 
        toast.error("Error uploading claim to DB: " + errorLogs.message)
        console.log("ErrorLogserror: ", errorLogs)
    }
    else { 
        toast.success("Success! Note that all claims created are set to stage 'superbill-received' at first. They need to be manually marked as submitted later.")
    }
  };

  return (
    <div className="flex flex-col space-y-2">
      <h3 className="font-semibold">Create new Claim</h3>
      <form onSubmit={handleNewClaimSubmit} className="space-y-4">
        <div>
          <Label htmlFor="date_of_service">Date of Service</Label>
          <Input
            id="date_of_service"
            type="date"
            value={newClaimData.date_of_service}
            onChange={(e) =>
              setNewClaimData({
                ...newClaimData,
                date_of_service: e.target.value,
              })
            }
            required
          />
        </div>
        <div>
          <Label htmlFor="payer">Payer</Label>
          <Select
            onValueChange={(value) =>
              setNewClaimData({ ...newClaimData, payer: value })
            }
            value={newClaimData.payer}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a payer" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Aetna">Aetna</SelectItem>
              <SelectItem value="Anthem">Anthem</SelectItem>
              <SelectItem value="Health Plan of San Mateo">
                Health Plan of San Mateo
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="provider">Provider</Label>
          <Input
            id="provider"
            value={newClaimData.provider}
            onChange={(e) =>
              setNewClaimData({ ...newClaimData, provider: e.target.value })
            }
            required
          />
        </div>
        <div>
          <Label htmlFor="charge">Charge</Label>
          <Input
            id="charge"
            type="number"
            value={newClaimData.charge}
            onChange={(e) =>
              setNewClaimData({ ...newClaimData, charge: e.target.value })
            }
            required
          />
        </div>
        <div>
          <Label htmlFor="invoice_id">Invoice ID</Label>
          <Input
            id="invoice_id"
            value={newClaimData.invoice_id}
            onChange={(e) =>
              setNewClaimData({ ...newClaimData, invoice_id: e.target.value })
            }
            required
          />
        </div>
        <Button type="submit">Submit New Claim</Button>
      </form>
    </div>
  );
}
