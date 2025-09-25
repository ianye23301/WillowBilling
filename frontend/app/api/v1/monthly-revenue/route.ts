import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/client";

const supabase = createClient();

export async function GET(req: NextRequest) {
    const url = req.nextUrl;
    const startDate = url.searchParams.get("startDate") || "20231000";
    const endDate = url.searchParams.get("endDate") || "20240930";

    const startDateNum = parseInt(startDate);
    const endDateNum = parseInt(endDate);

    const { data, error } = await supabase
        .from("ra")
        .select("*")
        .gte("transaction_date", startDateNum)
        .lte("transaction_date", endDateNum);

    if (error) {
        console.error("Error fetching data:", error);
        return NextResponse.error();
    }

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

    const monthlyRevenueData = data.reduce((acc, curr) => {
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

    let paymentsBySegmentData = data.reduce((acc, curr) => {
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

    return NextResponse.json({
        monthlyRevenueData,
        paymentsBySegmentData,
    });
}
