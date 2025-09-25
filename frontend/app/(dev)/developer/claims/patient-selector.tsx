"use client";
import { SupabasePatient } from "./temp-types";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select";
import { LoadingOverlay } from "@/components/LoadingOverlay";

export default function PatientSelector({
  callback,
}: {
  callback: (patient: SupabasePatient | null) => void;
}) {
  const supabase = createClient();
  const [allPatients, setAllPatients] = useState<SupabasePatient [] | null>(null);

  // On mount, prepare the claims preview
  useEffect(() => {
    const fetchPatients = async () => {
      const { data, error } = await supabase
        .from("willow_patients" as string)
        .select("*");
      if (error) {
        throw new Error("Error fetching data for patients: " + error.message);
      }
        setAllPatients(data);
    };
    fetchPatients();
  }, []);

  const assignPatientToCallback = async (chosenId: string) => { 
    const patient = allPatients?.find(patient => patient.id === chosenId) || null;
    console.log("Found patient is: ", patient)
    callback(patient)
  }

  return (
    <div className="flex flex-col space-y-4 mb-8 w-full">
      <h3>Choose Existing Patient</h3>
      {/* Claims choosing */}
      {allPatients && (
        <Select onValueChange={assignPatientToCallback}>
          <SelectTrigger>
            <SelectValue placeholder="Select a patient to create / modify a claim"></SelectValue>
          </SelectTrigger>

          <SelectContent>
            {allPatients.map((current, index) => (
              <SelectItem key={index} value={current.id as unknown as string}>
                {current.first_name} {current.last_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}
