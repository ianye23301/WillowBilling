import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/client";

const supabase = createClient();

function dateDifferenceInDays(date1: number, date2: number): number {
    const convertToDate = (date: number): Date => {
        const dateString = date.toString();
        const year = parseInt(dateString.substring(0, 4), 10);
        const month = parseInt(dateString.substring(4, 6), 10) - 1;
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
        .from("underpayments")
        .select("*")
        .gte("transaction_date", startDate)
        .lte("transaction_date", endDate)
        .neq("paid_amount", 0);

    if (error) {
        console.error("Error fetching data:", error);
        return NextResponse.error();
    }

    const totalVariance = data.reduce((sum, item) => sum + item.variance, 0);

    const totalClaims = data.length;

    return NextResponse.json({
        totalVariance,
        totalClaims,
    });
}
