import { Separator } from "@/components/ui/separator";
import { SearchParams } from "nuqs/parsers";
import { searchParamsCache, parseSearchParamString } from "@/lib/searchparams";
import { DateRange, ClaimLifecycle } from "@/constants/types";
import { FilteringCard } from "@/components/filtering-card";
import { fetchLifecycles } from "./fetchers/new-functions";
import CardGrid from "./views/card-grid";
import TopCategoriesDenialCodesGraph from "./views/top-categories-denial-codes-graph";
import UnrecoveredGrossDenied from "./views/unrecovered-gross-denied-graph";
import UnrecoveredByPayerGraph from "./views/unrecovered-by-payer-graph";
import RenderedDeniedLineGraph from "./views/rendered-denied-line-graph";
import PayerAdjustmentSummaryCard from "./views/payer-denial-categories";
type pageProps = {
    searchParams: SearchParams;
};

export default async function DenialsPage( {searchParams }: pageProps) {
    searchParamsCache.parse(searchParams);

    const dateTo = searchParamsCache.get("dateTo") as Date;
    const dateFrom = searchParamsCache.get("dateFrom") as Date;
    const payers: string[] = parseSearchParamString(
      searchParamsCache.get("payers") as string
    );
    const lifecycles = await fetchLifecycles(dateFrom, dateTo, payers)

    return ( 
        <div className = "mx-auto p-6 space-y-6"> 
            <FilteringCard />
            <Separator />

            {/* Our import now */}
            <CardGrid data={lifecycles} />
            <UnrecoveredGrossDenied lifecycles = {lifecycles} dateFrom = {dateFrom} dateTo = {dateTo} /> 
            <UnrecoveredByPayerGraph lifecycles={lifecycles as unknown as ClaimLifecycle[]} />
            <TopCategoriesDenialCodesGraph lifecycles={lifecycles} />
            <RenderedDeniedLineGraph lifecycles={lifecycles as unknown as ClaimLifecycle[]} dateFrom={dateFrom} dateTo={dateTo} />
            <PayerAdjustmentSummaryCard lifecycles={lifecycles} />
        </div>
    )

}