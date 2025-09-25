
import { columns } from "./columns";
import { LogTable } from "./log-table";
import { SupabaseLog, SupabaseEnrichedLog } from "@/constants/database.types.wrapper"

export default function RenderedTable({data}: {data: SupabaseEnrichedLog[]}) {
  return (
      <div className = "p-6">
          <LogTable columns = {columns} data={data} />
      </div>
  )
}