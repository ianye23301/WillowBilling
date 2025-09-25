
"use client"
import { columns } from "./columns"
import { ClaimsTable } from "./claims-table"
import { StageLog } from "@/constants/types"
import { snakeToCamelCase } from "@/utils/case"
import { SupabaseClaim, SupabasePatientAndClaim} from "@/constants/database.types.wrapper"
export function RenderedTable({ data }: { data: SupabasePatientAndClaim[] }) {

    console.log("Rendered data is: ", data)
    return (
        <div className = "">
            <ClaimsTable columns = {columns} data={data} />
        </div>
    )
}