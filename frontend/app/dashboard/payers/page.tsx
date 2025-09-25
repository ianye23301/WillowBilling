import { Separator } from "@/components/ui/separator";
import { FilteringCard } from "@/components/filtering-card";
import { SearchParams } from "nuqs/parsers";
import { searchParamsCache, parseSearchParamString } from "@/lib/searchparams";
import { RenderedPayerMixChart } from "./views/rendered-payer-mix-chart-choosepayer";
import { MiniPayerGraph } from "./views/mini-payer-graph"
type pageProps = {
  searchParams: SearchParams;
};
// Fetchers
import { fetchPayerMixInformation } from "./fetchers/graph-fetching";
import { fetchPayers } from "@/functions/payers";
import { fetchPayerTableData } from "./fetchers/table-fetching";
import { PayerTable } from "./components/payer-table";
import { columns } from "./components/columns";

export default async function PayersPage({ searchParams }: pageProps) {
  searchParamsCache.parse(searchParams);

  const dateTo = searchParamsCache.get("dateTo") as Date;
  const dateFrom = searchParamsCache.get("dateFrom") as Date;
  const payers: string[] = parseSearchParamString(
    searchParamsCache.get("payers") as string
  );

  console.log("Payers are: ", payers)

  const payerMixInformation = await fetchPayerMixInformation();
  const allPayers = await fetchPayers(); 

  const tableData = await fetchPayerTableData({ dateFrom, dateTo, payers })

  console.log("Table data is: ", tableData)

  return (
    <div className="mx-auto p-6 space-y-6">
      {/* <FilteringCard/>
      <Separator /> */}

      {/* All custom components */}
      <RenderedPayerMixChart initialData = {payerMixInformation} payers = {allPayers} />
      {/* @ts-ignore */}
      <PayerTable columns = {columns} data={tableData}/>


      
      {/* <TimeToPay data={averageTimeToPay} />
      <GrossCollectionRate data={grossCollectionRate} /> */}

      {/* Possible graph layout. */}
      {/* <div className = "grid grid-cols-3 gap-x-8">
      
          <div className = "col-span-2">
          <RenderedPayerMixChart initialData = {payerMixInformation} payers = {allPayers} />
          </div>

          <div className = "col-span-1">
            <MiniPayerGraph />
          </div>

          <div className = "col-span-3">
          <GrossCollectionRate data={grossCollectionRate} />

          </div>

      </div> */}



    </div>
  );
}
