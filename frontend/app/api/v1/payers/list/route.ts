import { fetchPayers } from "@/functions/payers";
import { NextResponse } from "next/server";

export async function GET() { 
    const payers = await fetchPayers();
    return NextResponse.json(payers);
}