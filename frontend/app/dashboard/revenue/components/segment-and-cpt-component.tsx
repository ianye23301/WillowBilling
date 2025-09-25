"use client"
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PaymentsBySegmentChart from "./payments-by-segment-chart-component";
import PaymentsByCPTChart from "./payments-by-cpt-chart-component";
import { useState } from "react";
import { RAData } from "@/constants/archive/deprecated-supabase-types";

export default function SegmentAndCPTComponent({ segmentData, cptData }: { segmentData: any[], cptData: any[] }) {

    const [activeTab, setActiveTab] = useState<string>("cpt");
    return (
        <Card>
        <CardContent className="p-6 pt-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Breakdown</h3>
            <div className="flex items-center space-x-4">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList>
                  <TabsTrigger value="cpt">Per CPT Codes</TabsTrigger>
                  <TabsTrigger value="payer">Per Payers</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>
          {activeTab === "cpt" && (
            <PaymentsByCPTChart data={cptData} />
          )}
          {activeTab === "payer" && (
            <PaymentsBySegmentChart data={segmentData} />
          )}
        </CardContent>
      </Card>
    )
}