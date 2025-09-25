"use client";
import React, { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { PayerMixChart } from "../components/payer-mix-chart";
import {
  MessageSquare,
  Monitor,
  Download,
  MoreHorizontal,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { MultiSelect } from "@/components/ui/multi-select";
import { Toggle } from "@/components/ui/toggle";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { FilterBox } from "@/components/ui/filter-box-no-nuqs";

export function RenderedPayerMixChart({
  initialData,
  payers,
}: {
  initialData: any;
  payers: any;
}) {
    const [data, setData] = useState(initialData);
    const [selectedPayers, setSelectedPayers] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showAll, setShowAll] = useState(false);
    const [sortConfig, setSortConfig] = useState({
      key: "total_paid",
      direction: "descending",
    });
    useEffect(() => {
        // Initially select top 5 payers by total_paid
        const top5Payers = [...initialData]
          .sort((a, b) => b.total_paid - a.total_paid)
          .slice(0, 5)
          .map((payer) => payer.payer_name);
        setSelectedPayers(top5Payers);
        setIsLoading(false);
      }, [initialData]);



  const sortedData = useMemo(() => {
    const processData = (data: any) => {
        if (selectedPayers === null) {
            return data;
        }
      let processedData = data.filter((item: any) =>
        selectedPayers.includes(item.payer_name)
      );
  
      if (!showAll) {
        const otherPayers = data.filter(
          (item: any) => !selectedPayers.includes(item.payer_name)
        );
        const other = otherPayers.reduce(
          (acc: any, curr: any) => ({
            payer_name: "Other",
            total_billed: acc.total_billed + curr.total_billed,
            total_paid: acc.total_paid + curr.total_paid,
            line_items: acc.line_items + curr.line_items,
          }),
          { payer_name: "Other", total_billed: 0, total_paid: 0, line_items: 0 }
        );
        processedData = [...processedData, other];
      }
  
      return processedData;
    };

    let sortableItems = processData(data);
    if (sortConfig.key !== null) {
      sortableItems.sort((a: any, b: any) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === "ascending" ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === "ascending" ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [data, sortConfig, selectedPayers, showAll]);

  const requestSort = (key: any) => {
    let direction = "ascending";
    if (sortConfig.key === key && sortConfig.direction === "ascending") {
      direction = "descending";
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (columnName: any) => {
    if (sortConfig.key === columnName) {
      return sortConfig.direction === "ascending" ? (
        <ChevronUp className="w-4 h-4" />
      ) : (
        <ChevronDown className="w-4 h-4" />
      );
    }
    return null;
  };

  if (isLoading) {
    return <div>Payer mix loading...</div>; // Or any loading indicator you prefer
  }

  return (
    <>

      <Card className="mb-6">
        <CardContent className="pr-12">
        <div className="flex justify-between items-center mb-4 gap-x-8">
      {/* <MultiSelect
          key={selectedPayers.join(',')} // This forces a re-render when selectedPayers changes
          options={payers.map((payer: string) => ({
            label: payer,
            value: payer,
          }))}
          onValueChange={setSelectedPayers}
          defaultValue={selectedPayers}
          placeholder="Select Payers"
          variant="default"
          animation={0}
          maxCount={3}
        /> */}

        <FilterBox filterKey="payer" title="Payer" options={payers.map((payer: string) => ({value: payer, label: payer}))}  setFilterValue={setSelectedPayers as any} filterValue={selectedPayers} />

        <div className="flex space-x-2">
          <div className="flex items-center space-x-4">
            <Switch
              id="show-other"
              checked={!showAll}
              onCheckedChange={(value) => setShowAll(!value)}
            />
            <span className = "text-sm whitespace-nowrap"> Show Other </span>
          </div>
          {/* <Button variant="outline" size="sm">
            <MessageSquare className="w-4 h-4 mr-2" /> View breakdowns
          </Button>
          <Button variant="outline" size="sm">
            <Monitor className="w-4 h-4 mr-2" /> View claims
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" /> Export
          </Button>
          <Button variant="outline" size="sm">
            <MoreHorizontal className="w-4 h-4" />
          </Button> */}
        </div>
      </div>
          <div className="flex items-start justify-between gap-x-4">
            <PayerMixChart data={sortedData} />
            <div className = "w-full max-h-[350px] overflow-y-auto">
            <Table className = ""> 
              <TableHeader>
                <TableRow>
                  <TableHead
                    onClick={() => requestSort("payer_name")}
                    className="cursor-pointer"
                  >
                    <div className="flex items-center">
                      {getSortIcon("payer_name")}
                      <span className="ml-1">Payer</span>
                    </div>
                  </TableHead>
                  <TableHead
                    onClick={() => requestSort("total_billed")}
                    className="text-right cursor-pointer"
                  >
                    <div className="flex items-center justify-end">
                      {getSortIcon("total_billed")}
                      <span className="ml-1">Total Billed</span>
                    </div>
                  </TableHead>
                  <TableHead
                    onClick={() => requestSort("total_paid")}
                    className="text-right cursor-pointer"
                  >
                    <div className="flex items-center justify-end">
                      {getSortIcon("total_paid")}
                      <span className="ml-1">Total Paid</span>
                    </div>
                  </TableHead>
                  <TableHead
                    onClick={() => requestSort("line_items")}
                    className="text-right cursor-pointer"
                  >
                    <div className="flex items-center justify-end">
                      {getSortIcon("line_items")}
                      <span className="ml-1"># of Line Items</span>
                    </div>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedData.map((row: any, index: any) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">
                      {row.payer_name}
                    </TableCell>
                    <TableCell className="text-right">
                      $
                      {row.total_billed.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </TableCell>
                    <TableCell className="text-right">
                      $
                      {row.total_paid.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </TableCell>
                    <TableCell className="text-right">
                      {row.line_items.toLocaleString("en-US")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            </div>

          </div>
        </CardContent>
      </Card>
    </>
  );
}
