import PaymentsBySegmentChart from "../components/payments-by-segment-chart-component";

import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RAData } from "@/constants/archive/deprecated-supabase-types";
import { fetchRAData } from "@/lib/supabase/fetch";
import { calculatePaymentsBySegment, calculatePaymentsByCPT } from "../fetchers/graph-fetching";
import SegmentAndCPTComponent from "../components/segment-and-cpt-component";
import { FilteringCardData } from "@/constants/types";

export default async function RenderedSegmentAndCPTChart( { dateFrom, dateTo, payers }: FilteringCardData) {
    const data = await fetchRAData(dateFrom, dateTo, payers);
    const paymentsBySegmentData = calculatePaymentsBySegment(data);
    const paymentsByCPTData = await calculatePaymentsByCPT(dateFrom, dateTo, payers);
    // console.log("Payments by CPT data:", paymentsByCPTData);
    return (
        <SegmentAndCPTComponent segmentData={paymentsBySegmentData} cptData={paymentsByCPTData} />
    )
}