import { DateRange } from "@/constants/types";
import { date2YYYYMMDD, dateDifferenceInDays } from "@/lib/dateUtils";
import { RAData } from "@/constants/archive/deprecated-supabase-types";

  /**
   * Calculates the total insurance paid amount
   * @param data - Array of RA data
   * @returns Total insurance paid amount
   */
  export const calculateTotalInsurancePaid = (data: RAData[]): number => 
    data.reduce((sum, item) => sum + item.paid_amount, 0);
  
  /**
   * Calculates the median time to payment
   * @param data - Array of RA data
   * @returns Median time to payment in days
   */
  export const calculateMedianTimeToPayment = (data: RAData[]): number => {
    const differences = data.map(item => 
      dateDifferenceInDays(item.service_date, item.transaction_date)
    ).sort((a, b) => a - b);
  
    const middleIndex = Math.floor(differences.length / 2);
    const result = differences.length % 2 === 0
      ? (differences[middleIndex - 1] + differences[middleIndex]) / 2
      : differences[middleIndex];
    
    return isNaN(result) ? 0 : result;
  };
  /**
   * Calculates the percentage of approved claims
   * @param data - Array of RA data
   * @returns Percentage of approved claims
   */
  export const calculatePercentageApproved = (data: RAData[]): number => {
    const approvedCount = data.filter(item => item.status === 1).length;
    const totalCount = data.filter(item => item.status === 1 || item.status === 4).length;
    return totalCount > 0 ? (approvedCount / totalCount) * 100 : 0;
  };
  
  /**
   * Calculates the average paid amount for approved claims
   * @param data - Array of RA data
   * @returns Average paid amount for approved claims
   */
  export const calculateAveragePaidAmountForApproved = (data: RAData[]): number => {
    const approvedItems = data.filter(item => item.status === 1);
    const totalPaid = approvedItems.reduce((sum, item) => sum + item.paid_amount, 0);
    return approvedItems.length > 0 ? totalPaid / approvedItems.length : 0;
  };