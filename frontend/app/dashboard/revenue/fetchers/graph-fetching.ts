import { RAData } from "@/constants/archive/deprecated-supabase-types";
import { formatDate } from "@/lib/dateUtils";
import { createClient } from "@/utils/supabase/server"

const hashNumToMonth = {
    "01": "Jan",
    "02": "Feb",
    "03": "Mar",
    "04": "Apr",
    "05": "May",
    "06": "Jun",
    "07": "Jul",
    "08": "Aug",
    "09": "Sep",
    "10": "Oct",
    "11": "Nov",
    "12": "Dec",
};

export interface MonthlyRevenue {
    yearMonth: string;
    month: string;
    year: number;
    insurancePaid: number;
    patientPaid: number;
}
export const calculateMonthlyRevenue = (data: RAData[]): MonthlyRevenue[] => {

    const monthlyRevenueData = data.reduce<MonthlyRevenue[]>((acc, curr) => {
        // Extract the year and month from the transaction_date
        const year = curr.transaction_date.toString().slice(0, 4);
        const monthNum = curr.transaction_date
            .toString()
            .slice(4, 6) as keyof typeof hashNumToMonth;
        const month = hashNumToMonth[monthNum];
        const yearMonth = `${year}-${month}`;

        // Find the existing year-month in the accumulator
        const existingMonth = acc.find(
            (item: { yearMonth: string }) => item.yearMonth === yearMonth
        );

        // If the year-month exists, update the insurancePaid and patientPaid
        if (existingMonth) {
            existingMonth.insurancePaid += curr.paid_amount;
            existingMonth.patientPaid += 0;
        } else {
            // If the year-month does not exist, add a new entry to the accumulator
            acc.push({
                yearMonth,
                month,
                year: parseInt(year),
                insurancePaid: curr.paid_amount,
                patientPaid: 0,
            });
        }

        return acc;
    }, []);

    // Sort the monthlyRevenueData by year and month
    monthlyRevenueData.sort(
        (
            a: { year: number; month: string },
            b: { year: number; month: string }
        ) => {
            if (a.year !== b.year) {
                return a.year - b.year;
            }
            const monthOrder = [
                "Jan",
                "Feb",
                "Mar",
                "Apr",
                "May",
                "Jun",
                "Jul",
                "Aug",
                "Sep",
                "Oct",
                "Nov",
                "Dec",
            ];
            return monthOrder.indexOf(a.month) - monthOrder.indexOf(b.month);
        }
    );

    return monthlyRevenueData;

}


export const calculatePaymentsByCPT = async (from: Date, to: Date, payers: string[] | null): Promise<any[]> => { 

    const supabase = createClient() 

    if (payers && payers.length === 0) {
        payers = null;
    }

    const { data, error } = await supabase.rpc("get_payments_by_cpt", {
        start_date: parseInt(formatDate(from)),
        end_date: parseInt(formatDate(to)),
        payers: payers ?? undefined
    });

    if (error) {
        console.error("Error fetching data:", error);
        throw new Error("Error fetching data in calculatePaymentsByCPT:" + error.message);
    }

    // Rename insurance_paid to insurancePaid and patient_paid to patientPaid in each object
    const renamedData = data.map((item: any) => ({
        ...item,
        insurancePaid: item.insurance_paid,
        patientPaid: item.patient_paid,
        insurance_paid: undefined,
        patient_paid: undefined,
    }));

    // Remove the undefined insurance_paid and patient_paid properties
    // and filter out codes with 0 insurance_paid
    const formattedData = renamedData
        .filter((item: any) => item.insurancePaid > 0)
        .map(
            ({
                insurance_paid,
                patient_paid,
                ...rest
            }: {
                insurance_paid: number;
                patient_paid: number;
                [key: string]: any;
            }) => rest
        );

    return formattedData;
}


export interface PaymentsBySegment {
    provider: string;
    insurancePaid: number;
    patientPaid: number;
}

export const calculatePaymentsBySegment = (data: RAData[]): PaymentsBySegment[] => { 
    let paymentsBySegmentData = data.reduce<PaymentsBySegment[]>((acc, curr) => {
        // Find the existing provider in the accumulator
        const existingProvider = acc.find(
            (item: { provider: string }) => item.provider === curr.payer_name
        );

        // If the provider exists, update the insurancePaid
        if (existingProvider) {
            existingProvider.insurancePaid += curr.paid_amount;
        } else {
            // If the provider does not exist, add a new entry to the accumulator
            acc.push({
                provider: curr.payer_name,
                insurancePaid: curr.paid_amount,
                patientPaid: 0, // Assuming patient paid is not available in this data
            });
        }
        return acc;
    }, []);

    // Filter out providers with insurancePaid equal to 0
    const filteredPaymentsBySegmentData = paymentsBySegmentData.filter(
        (item: { insurancePaid: number }) => item.insurancePaid !== 0
    );

    // Replace the original array with the filtered one
    paymentsBySegmentData = filteredPaymentsBySegmentData;

    return paymentsBySegmentData;
}