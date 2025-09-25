"use client";

import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import WillowLog from "./WillowLog";
import ClaimsLog from "./Claims";
import { SupabaseLog, SupabaseClaim, SupabasePatientAndClaim, SupabaseEnrichedLog } from "@/constants/database.types.wrapper"

export default function AuditAndLog({claimsData, logsData}: { claimsData: SupabasePatientAndClaim[], logsData: SupabaseEnrichedLog[] }) {
  const [currentTab, setCurrentTab] = useState("claims");

  return (
    <>
      <Tabs value={currentTab} onValueChange={setCurrentTab}>
        <div className="bg-background py-4 px-6 shadow-sm border-b flex flex-row justify-between mx-auto sticky top-0 z-10">
          <TabsList>
            <TabsTrigger value="claims">All Claims</TabsTrigger>
            <TabsTrigger value="log" className="relative">
              Willow Log
              <span className="absolute -top-1.5 -right-1.5 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#8271EB] opacity-65"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-[#8271EB] opacity-65"></span>
              </span>
            </TabsTrigger>
          </TabsList>
          {/* <DateRangePicker onUpdate={handleDateRangeUpdate} initialDateFrom={dateRange.from} initialDateTo={dateRange.to} /> */}
        </div>

        <TabsContent value="claims"><ClaimsLog data = {claimsData} /></TabsContent>
        <TabsContent value="log"><WillowLog data={logsData} /></TabsContent>
      </Tabs>
    </>
  );
}
