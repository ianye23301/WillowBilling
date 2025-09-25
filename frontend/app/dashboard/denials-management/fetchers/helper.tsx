import { WorkingClaims, tasks } from "../components/mockData/data"
import { Tasks, SubmittedClaim, TaskResult } from "@/constants/types"

export const getTasks = () => {
    const claims = WorkingClaims
    const taskData = tasks
    const taskResults = findTaskDetails(taskData, claims);
    console.log(taskResults);
    return taskResults as TaskResult[]
}
function findTaskDetails(tasks: Tasks[], submittedClaims: SubmittedClaim[]): TaskResult[] {
  return tasks.reduce((results: TaskResult[], task) => {
      // Find the claim with the matching claimId
      const claim = submittedClaims.find(c => c.claimInfo.claimId === task.claimId);

      // If claim is not found, return a TaskResult with an error message
      if (!claim) {
          results.push({ 
              claimId: task.claimId, 
              serviceDate: 0,
              patientName: 'Unknown',  // Set default if claim not found
              providerResponsibility: [{ 
                  category: task.category, 
                  toWork: { error: `Claim not found` } 
              }] 
          });
          return results;
      }

      // Access patientName and serviceDate from the found claim
      const { patientName } = claim.demographicInfo;
      const { serviceDate } = claim.claimInfo;
      
      // Access the specified category data on the found claim
      const categoryData = (claim as any)[task.category];

      // Extract the requested details into `toWork`
      const toWork = task.details.reduce((acc, detail) => {
          if (categoryData && categoryData[detail] !== undefined) {
              acc[detail] = categoryData[detail];
          } else {
              acc[detail] = `Field ${detail} not found`;
          }
          return acc;
      }, {} as Record<string, any>);

      // Check if there is an existing TaskResult for the claimId
      let taskResult = results.find(result => result.claimId === task.claimId);

      // If no TaskResult exists for this claimId, create a new one
      if (!taskResult) {
          taskResult = { 
              claimId: task.claimId, 
              providerResponsibility: [], 
              serviceDate,  // Use serviceDate from submittedClaims
              patientName   // Use patientName from submittedClaims
          };
          results.push(taskResult);
      }

      // Add the current `category` and `toWork` as a new `providerResponsibility` entry
      taskResult.providerResponsibility.push({ category: task.category, toWork });

      return results;
  }, []);
}

  // Example usage
 
  