import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/client";

const supabase = createClient();

export async function GET(req: NextRequest) {
    const url = req.nextUrl;
    const startDate = url.searchParams.get("startDate") || "20231000";
    const endDate = url.searchParams.get("endDate") || "20240930";

    const { data, error } = await supabase
        .from("underpayments")
        .select("*")
        .gte("transaction_date", startDate)
        .lte("transaction_date", endDate)
        .neq("paid_amount", 0)
        .neq("patient_name", "HAYDEN  LIANG");

    if (error) {
        console.error("Error fetching data:", error);
        return NextResponse.error();
    }

    return NextResponse.json(data);
}
