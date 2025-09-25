// import { LoadingOverlay } from "@/components/LoadingOverlay";
// import AuditAndLog from "./AuditAndLog";
// import { Suspense } from "react";
// import { createClient } from "@/utils/supabase/server"
// import { ClaimLog, StageLog } from "@/constants/types";
// import { toast } from "sonner"
// import { snakeToCamelCase } from "@/utils/case";

// export default async function Page() {
//   const supabase = createClient();

//   /**
//    * Fetches claim log data from the Supabase database.
//    * @returns {Promise<ClaimLog[]>} A promise that resolves to an array of ClaimLog objects.
//    */
//   const getClaimsLogData = async (): Promise<ClaimLog[]> => {
//     const { data, error } = await supabase.from("willow_logs" as string).select('*');
//     console.log("Data is : ", data)
//     if (error) { 
//       toast.error(`There was an error fetching data: ${error.message}`);
//     }
//     return data as ClaimLog[];
//   };

//   /**
//    * Generates stage data from claim data.
//    * @param {ClaimLog[]} claimData - Array of claim log data.
//    * @returns {StageLog[]} Array of stage log data.
//    */
//   const generateStages = (claimData: ClaimLog[]): StageLog[] => { 
//     return claimData.map((claim) => {
//       let stage: string;
//       switch (claim.action) {
//         case "submitted-claim":
//           stage = "Submitted";
//           break;
//         case "received-superbill":
//           stage = "Received";
//           break;
//         case "received-claim-response":
//           stage = "Accepted"; // TODO: Fix this logic for production
//           break;
//         case "appealed-denial":
//           stage = "Appealed";
//           break;
//         default:
//           stage = "Unknown";
//       }
//       return { ...claim, stage };
//     });
//   }

//   // Fetch claim data and generate stage data
//   const data: ClaimLog[] = await getClaimsLogData();
//   const stageData = generateStages(data);
//   const camelCaseData: StageLog[] = stageData.map((item) => snakeToCamelCase(item as Record<string, any>)) as StageLog[];

//   return (
//     <Suspense fallback={<LoadingOverlay />}>
//       <AuditAndLog data = {camelCaseData} />
//     </Suspense>
//   );
// }


import React from 'react'

function page() {
  return (
    <div>page</div>
  )
}

export default page