import { MetricCard } from "@/components/cards/metric-card";
import { getInitialDenialRate, getInitialGrossDenied, getRecoveryRate, getTotalDenied } from "../fetchers/statistics";
export default async function CardGrid({data}: {data: any}) { 
    return ( 
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="First Time Pass Rate"
          value={`${getInitialDenialRate(data)}%`}
          info="The percentage of claims that are denied at the first level of review."
        />
        <MetricCard
          title="Total Initial Gross Denials"
          value={`$${getInitialGrossDenied(data)}`}
          info="The total amount of money that was denied at the first level of review."
        />
        <MetricCard
          title="Average Recovery Rate"
          value={getRecoveryRate(data)}
          info="The average percentage of money that is recovered from denied claims."
        />
        <MetricCard
          title="Total Gross Unrecovered"
          value={`$${getTotalDenied(data)}`}
      info="The total amount of money from denied claims that has not been recovered through appeals or other means."
        />
      </div>
    )
}