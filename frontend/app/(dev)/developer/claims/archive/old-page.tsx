// "use client";
// import { createClient } from "@/utils/supabase/client";
// import { useState, useEffect } from "react";
// import { ClaimLog, ClaimLogSnakeCase } from "@/constants/types";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { toast } from "sonner";
// import { z } from "zod";
// import { ClaimForm } from "../claim-information-form";
// import { formSchema } from '../claim-information-form'
// import { camelToSnakeCase } from "@/utils/case";



//     /**
//     * Generates all claims that are the most recent within the stages, as well as unique. The same helper method with the same name is elsewhere in the codebase.
//     * @param {ClaimLog[]} data
//     */
//   function findUniqueRecentClaims(data: ClaimLogSnakeCase[]) { 
//       return data.reduce((acc, item) => {
//         const existingItemIndex = acc.findIndex(existingItem => existingItem.invoice_id === item.invoice_id);
    
//         if (existingItemIndex === -1) {
//           // No matching id, add the item
//           acc.push(item);
//         } else {
//           // Some matching id, so check if the timestamp is more recent
//           if (new Date(item.timestamp) > new Date(acc[existingItemIndex].timestamp)) {
//             // Replace the existing item with the more recent one
//             acc[existingItemIndex] = item;
//           }
//         }
    
//         return acc;
//       }, [] as ClaimLogSnakeCase[]);
//     }


// type FormValues = z.infer<typeof formSchema>

// interface ClaimsPreview {
//   invoice_id: number;
//   patient_name: string;
// }

// interface Patients {
//   id: string;  
//   first_name: string; 
//   last_name: string;
//   email: string; 
//   phone_number: string; 
// }

// export default function ClaimsSubmission() {
//   const supabase = createClient();
//   const [claimsPreview, setClaimsPreview] = useState<ClaimsPreview[] | null>(
//     null
//   );
//   const [chosenClaimID, setChosenClaimID] = useState<string | null>(null);
//   const [ fetchedClaimInformation, setFetchedClaimInformation ] = useState<ClaimLogSnakeCase | null>(null); 
//   const [ allPatients, setAllPatients ] = useState<Patients[] | null>(null); 

//   const fetchAndSetClaimsPreview = async (patientId: string) => { 
//     const { data, error } = await supabase.from("willow_logs" as string).select("")
//   }

//   // On mount, prepare the claims preview
//   useEffect(() => {
//     const fetchClaims = async () => {
//       const { data, error } = await createClient()
//         .from("willow_logs" as string)
//         .select("*");
//         if (error) { throw new Error("Error fetching data for claims: " + error.message)}
//         const uniqueData = findUniqueRecentClaims(data) 
//       setClaimsPreview((uniqueData as unknown as ClaimsPreview[]) || []);
//     };


//     const fetchPatients = async () => { 
//       const { data, error } = await supabase.from("willow_patients" as string).select("*")
//       if (error ) { throw new Error("Error fetching data for patients: " + error.message)}
//       setAllPatients(data)
//     }
//     fetchClaims();
//     fetchPatients();
//   }, []);

//   // When the chosen claim ID changes, auto-fill the form accurately
//   useEffect(() => {
//     const fetchClaimFromClaimID = async () => {
//       const { data: claim, error } = await supabase
//         .from("willow_logs" as string)
//         .select("*")
//         .eq("invoice_id", chosenClaimID)


//       if (error) {
//         toast.error("Error fetching claim from id: " + error.message);
//       } else {
//         // Find the most recent claim from the array
//         const mostRecentClaim = claim.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
//         console.log("Most recent claim: ", mostRecentClaim)
//         setFetchedClaimInformation(mostRecentClaim as unknown as ClaimLogSnakeCase)
//         toast.success("Fetched Claim Information for ID: " + chosenClaimID);
//       }
//     };
//     if (chosenClaimID !== null) {
//       fetchClaimFromClaimID();
//     }

//     console.log(chosenClaimID);
//   }, [chosenClaimID]);


//   async function onSubmit (data: FormValues) { 
//     console.log("In the callback function... here are form values: ", data)
//     const snakeCaseData = camelToSnakeCase(data) 
//     const { error } = await supabase.from("willow_logs" as string).insert(snakeCaseData)
//     if (error ) { 
//       toast.error("Error is: " + error.message) 
//     }
//     else { 
//       toast.success("Successfully updated claim with ID: " + data.invoiceId)
//     }

//     return 
//   }

//   return (
//     <div className="flex flex-col p-6 space-y-4">

// <div className="flex flex-col space-y-4 mb-8 w-full">
//         <h3>Choose Existing Patient</h3>
//         {/* Claims choosing */}
//         {allPatients && (
//           <Select onValueChange={fetchAndSetClaimsPreview}>
//             <SelectTrigger>
//               <SelectValue placeholder="Select a patient to create / modify a claim"></SelectValue>
//             </SelectTrigger>

//             <SelectContent>
//               {allPatients.map((current, index) => (
//                 <SelectItem key={index} value={current.id as unknown as string}>
//                   {current.first_name}{" "}{current.last_name}
//                 </SelectItem>
//               ))}
//             </SelectContent>
//           </Select>
//         )}
//       </div>

//       <div className="flex flex-col space-y-4 mb-8 w-full">
//         <h3>Choose Existing Claim</h3>
//         {/* Claims choosing */}
//         {claimsPreview && (
//           <Select onValueChange={setChosenClaimID}>
//             <SelectTrigger>
//               <SelectValue placeholder="Select an existing claim"></SelectValue>
//             </SelectTrigger>

//             <SelectContent>
//               {claimsPreview.map((current, index) => (
//                 <SelectItem key={index} value={current.invoice_id as unknown as string}>
//                   {" "}
//                   {current.patient_name}{" "}
//                 </SelectItem>
//               ))}
//             </SelectContent>
//           </Select>
//         )}
//       </div>

//       <ClaimForm onSubmit = {onSubmit} defaultValues = { fetchedClaimInformation }/>
//     </div>
//   );
// }
