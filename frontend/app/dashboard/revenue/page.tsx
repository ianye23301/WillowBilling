import { Separator } from "@/components/ui/separator";
import { FilteringCard } from "@/components/filtering-card";
import { SearchParams } from "nuqs/parsers";
import { searchParamsCache, parseSearchParamString } from "@/lib/searchparams";
import CardGrid from "./views/card-grid";
import RenderedMonthlyRevenueChart from "./views/rendered-monthly-revenue-chart";
import RenderedSegmentAndCPTChart from "./views/rendered-segment-and-cpt-chart";
type pageProps = {
  searchParams: SearchParams;
};

export default async function f({ searchParams }: pageProps) {
  searchParamsCache.parse(searchParams);

  const dateTo = searchParamsCache.get("dateTo") as Date;
  const dateFrom = searchParamsCache.get("dateFrom") as Date;
  const payers: string[] = parseSearchParamString(
    searchParamsCache.get("payers") as string
  );

  return (
    <div className="mx-auto p-6 space-y-6">
      <FilteringCard />
      <Separator />

      {/* All custom components */}
      <CardGrid dateFrom={dateFrom} dateTo={dateTo} payers={payers} />
      <RenderedMonthlyRevenueChart dateFrom={dateFrom} dateTo={dateTo} payers={payers} />
      <RenderedSegmentAndCPTChart dateFrom={dateFrom} dateTo={dateTo} payers={payers} />
    </div>
  );
}
