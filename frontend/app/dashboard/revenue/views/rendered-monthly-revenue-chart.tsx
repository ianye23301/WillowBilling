import RevenueChartComponent from "../components/monthly-revenue-chart-component";
import { fetchRAData } from "@/lib/supabase/fetch";
import { RAData } from "@/constants/archive/deprecated-supabase-types";
import { calculateMonthlyRevenue, MonthlyRevenue } from "../fetchers/graph-fetching";
import { FilteringCardData } from "@/constants/types";

export default async function RenderedMonthlyRevenueChart({dateFrom, dateTo, payers}: FilteringCardData) {
  const ra_data = (await fetchRAData(dateFrom, dateTo, payers)) as RAData[];
  const data = calculateMonthlyRevenue(ra_data) as MonthlyRevenue[];

  return <RevenueChartComponent data={data} />;
}
