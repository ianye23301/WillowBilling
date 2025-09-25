import { MetricCard } from "@/components/cards/metric-card"
import { fetchRAData } from "@/lib/supabase/fetch";
import { calculateTotalInsurancePaid, calculateMedianTimeToPayment, calculateAveragePaidAmountForApproved } from "../fetchers/card-data-fetching"

import { FilteringCardData } from "@/constants/types";

export default async function CardGrid({ dateFrom, dateTo, payers }: FilteringCardData) { 
    const cardData = await fetchRAData(dateFrom, dateTo, payers);
    return ( 
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <MetricCard
          title="Total Payments"
          value={`$${calculateTotalInsurancePaid(cardData)?.toFixed(2) ?? "0.00"}`}
          change={19.4}
          info="Total amount paid by insurance companies."
        />
        <MetricCard
          title="Median Time To Decision"
          value={`${calculateMedianTimeToPayment(cardData) ?? 0} Days`}
          change={1.3}
          info="Median time for insurance payers to process payments."
        />
        {/* <MetricCard
          title="First Time Pass Rate"
          value={`${getInitialDenialRate(data)}%`}
          change={13.3}
          info="Percentage of payments that are processed in the first instance (in other words, without any appeals / denials)."
        /> */}
        <MetricCard
          title="$ Paid Per Encounter"
          value={`$${
            calculateAveragePaidAmountForApproved(cardData)?.toFixed(2) ?? "0.00"
          }`}
          change={29.5}
          info="Average amount paid per encounter / claim."
        />
      </div>
    )
}