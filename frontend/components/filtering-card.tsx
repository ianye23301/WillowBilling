"use client";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { FilterBox } from "@/components/ui/filter-box";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { useQueryState, parseAsIsoDateTime} from "nuqs";
import { searchParams } from "@/lib/searchparams";
import { DateRange } from "@/constants/types";
import { useEffect, useState } from "react";
type FilteringCardProps = {
  showDateFilter?: boolean;
  showPayerFilter?: boolean;
  showViewByFilter?: boolean;
};
import { toProperCase } from "@/lib/stringUtils";
import { cn } from "@/lib/utils";
export function FilteringCard({
  showDateFilter = true,
  showPayerFilter = true,
  showViewByFilter = true,
}: FilteringCardProps) {

  const [dateToFilter, setDateToFilter] = useQueryState("dateTo", searchParams.dateTo);
  const [dateFromFilter, setDateFromFilter] = useQueryState("dateFrom", searchParams.dateFrom);
  const [payersFilter, setPayersFilter] = useQueryState("payers", searchParams.payers)
  const [viewByFilter, setViewByFilter] = useQueryState("viewBy", searchParams.viewBy)
  const [payers, setPayers] = useState<string[]>([])


  // Caching payers for 24 hours. This is just so we only have to fetch in the first request. 
  useEffect(() => {
    const fetchPayers = async () => {
      const cachedPayers = localStorage.getItem('cachedPayers');
      const cachedTimestamp = localStorage.getItem('cachedPayersTimestamp');

      if (cachedPayers && cachedTimestamp) {
        const now = new Date().getTime();
        const cacheAge = now - parseInt(cachedTimestamp);
        if (cacheAge < 24 * 60 * 60 * 1000) { // 24 hours in milliseconds
          setPayers(JSON.parse(cachedPayers));
          return;
        }
      }

      try {
        const response = await fetch("/api/v1/payers/list");
        const data = await response.json();
        setPayers(data);

        localStorage.setItem('cachedPayers', JSON.stringify(data));
        localStorage.setItem('cachedPayersTimestamp', new Date().getTime().toString());
      } catch (error) {
        console.error("Failed to fetch payers:", error);
        if (cachedPayers) {
          setPayers(JSON.parse(cachedPayers));
        }
      }
    };

    fetchPayers();
  }, []);



  const dateOnUpdate = (values: {range: DateRange}) => {
    setDateToFilter(values.range.to as Date)
    setDateFromFilter(values.range.from as Date)
  }
  return (

      <div className = "grid grid-cols-2 gap-x-4" > 

<FilterBox
            filterKey="payer"
            title="Payer Filter"
            options={payers.map((payer) => ({value: payer, label: payer}))}
            setFilterValue={setPayersFilter as any}
            filterValue={payersFilter || ""}
            disabled = {!showPayerFilter}
          />

                <DateRangePicker 
            onUpdate={dateOnUpdate} 
            initialDateFrom={dateFromFilter as Date} 
            initialDateTo={dateToFilter as Date} 
          />
      
      </div>
      // <div className="flex min-w-full">
      //   {showPayerFilter && (
      //     <div className = "flex-grow justify-start">
      //     <FilterBox
      //       filterKey="payer"
      //       title="Payer Filter"
      //       options={payers.map((payer) => ({value: payer, label: payer}))}
      //       setFilterValue={setPayersFilter as any}
      //       filterValue={payersFilter || ""}
      //       className="max-w-[250px]"
      //       disabled = {!showPayerFilter}
      //     />
      //     </div>
      //   )}
      //   {showDateFilter && (
      //       <div className = "flex w-full justify-end">
      //     <DateRangePicker 
      //       onUpdate={dateOnUpdate} 
      //       initialDateFrom={dateFromFilter as Date} 
      //       initialDateTo={dateToFilter as Date} 
      //       className="max-w-[250px]"
      //     />
      //     </div>
      //   )}
      // </div>
  );
}
