"use client";
import { useState, useEffect } from "react";
import { Tables } from "@/constants/database.types";
import { createClient } from "@/utils/supabase/client"
import { toast } from "sonner"

// Components
import PatientSelector from "./patient-selector";
import ClaimSelector from "./claim-selector";
import ClaimForm from "./claim-information-form";
import NewClaimForm from "./new-claim-form";
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Subject to change between deployment and branch.
type SupabasePatient = Tables<"willow_patients">;
type SupabaseClaim = Tables<"willow_claims">;
type SupabaseLog = Tables<"willow_logs">;

export default function ClaimsPage() {
  const supabase = createClient(); 
  const [chosenPatient, setChosenPatient] = useState<SupabasePatient | null>();
  const [allClaims, setAllClaims] = useState<SupabaseClaim [] | null> (null); 
  const [chosenClaim, setChosenClaim] = useState<SupabaseClaim | null>();
  const [loading, setLoading] = useState(false)


  // Whenever we choose a new patient, update the list of all claims.
  useEffect(() => {
    const fetchAllClaims = async () => {
      setLoading(true);
      if (chosenPatient) { 
        const { data } = await supabase.from("willow_claims" as string).select("*").eq("patient_id", chosenPatient.id)
        if ( data && data.length !== 0) {
          console.log(data)
          toast.info("Found existing claims!")
          setAllClaims(data)
        }
        else { 
          toast.info("Found no available claims....")
          setAllClaims(null)
        }
      }
      setLoading(false);
    }

    fetchAllClaims()

  }, [chosenPatient])

  return (
    <div className="flex flex-col w-full p-6 space-y-4">
      {/* Patient Selector */}
      <PatientSelector callback={setChosenPatient} />

      <Separator />

      {!loading && chosenPatient && (
        <Tabs defaultValue="edit-claim">
          <TabsList>
          <TabsTrigger value="edit-claim">Edit Claim</TabsTrigger>
            <TabsTrigger value="new-claim">New Claim</TabsTrigger>
          </TabsList>
          <TabsContent value="new-claim">
            <NewClaimForm patient={chosenPatient} />
          </TabsContent>
          <TabsContent value="edit-claim">
            <div className="space-y-4">
              {allClaims !== null && (
                <ClaimSelector patient={chosenPatient} callback={setChosenClaim} />
              )}
              {chosenClaim && (
                <ClaimForm
                  claimDefaultValues={chosenClaim}
                  patientDefaultValues={chosenPatient}
                />
              )}
              {allClaims === null && (
                <p>No claims found for this patient.</p>
              )}
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
