import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/client";

const supabase = createClient();

function dateDifferenceInDays(date1: number, date2: number): number {
    // Convert the date from YYYYMMDD format to a Date object
    const convertToDate = (date: number): Date => {
        const dateString = date.toString();
        const year = parseInt(dateString.substring(0, 4), 10);
        const month = parseInt(dateString.substring(4, 6), 10) - 1; // Months are zero-based
        const day = parseInt(dateString.substring(6, 8), 10);
        return new Date(year, month, day);
    };

    const firstDate = convertToDate(date1);
    const secondDate = convertToDate(date2);

    // Get the time difference in milliseconds and convert it to days
    const timeDiff = Math.abs(secondDate.getTime() - firstDate.getTime());
    const diffInDays = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

    return diffInDays;
}
export async function GET(req: NextRequest) {
    const url = req.nextUrl;
    const startDate = url.searchParams.get("startDate") || "20231000";
    const endDate = url.searchParams.get("endDate") || "20240930";

    const { data, error } = await supabase
        .from("ra")
        .select("*")
        .gte("transaction_date", startDate)
        .lte("transaction_date", endDate);

    if (error) {
        console.error("Error fetching data:", error);
        return NextResponse.error();
    }

    const totalInsurancePaid = data.reduce(
        (sum, item) => sum + item.paid_amount,
        0
    );
    const serviceDateDifferences = data.map((item) => {
        return dateDifferenceInDays(item.service_date, item.transaction_date);
    });

    const sortedDifferences = serviceDateDifferences.sort((a, b) => a - b);
    const middleIndex = Math.floor(sortedDifferences.length / 2);
    const medianTimeToPayment =
        sortedDifferences.length % 2 === 0
            ? (sortedDifferences[middleIndex - 1] +
                  sortedDifferences[middleIndex]) /
              2
            : sortedDifferences[middleIndex];
    const percentageWithStatus1 =
        (data.filter((item) => item.status === 1).length /
            data.filter((item) => item.status === 1 || item.status === 4)
                .length) *
        100;

    
    const totalAveragePaidAmountForStatus1 =
        data
            .filter((item) => item.status === 1)
            .reduce((sum, item) => sum + item.paid_amount, 0) /
        data.filter((item) => item.status === 1).length;

    return NextResponse.json({
        totalInsurancePaid,
        medianTimeToPayment,
        percentageWithStatus1,
        totalAveragePaidAmountForStatus1,
    });
}
