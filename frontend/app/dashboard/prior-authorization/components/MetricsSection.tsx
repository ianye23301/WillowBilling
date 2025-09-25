import { MetricCard } from "@/components/cards/metric-card"
import { Clock, Send, AlertCircle } from "lucide-react"
import { PriorAuthPatient } from "../mock-data"

interface MetricsSectionProps {
  patients: PriorAuthPatient[]
}

export function MetricsSection({ patients }: MetricsSectionProps) {
  const stats = {
    dueCount: {
      title: "Due This Week",
      value: patients.filter(p => new Date(p.prior_auth_due_date) <= new Date()).length,
      icon: Clock
    },
    submittedLastWeek: {
      title: "Submitted Last Week",
      value: patients.filter(p => p.prior_auth_status === "submitted").length,
      icon: Send
    },
    approvalRate: {
      title: "Approval Rate",
      value: "85%",
      icon: AlertCircle
    }
  }

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <MetricCard {...stats.dueCount} />
      <MetricCard {...stats.submittedLastWeek} />
      <MetricCard {...stats.approvalRate} />
    </div>
  )
} 