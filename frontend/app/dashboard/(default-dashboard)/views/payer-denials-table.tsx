import { fetchPayersAndDenials } from "../fetchers/fetch";
import { FilteringCardData } from "@/constants/types";

export default async function PayerDenialsTable({dateFrom, dateTo, payers}: FilteringCardData) {
    const data = await fetchPayersAndDenials(dateFrom, dateTo, payers);
    console.log("Fetch payers and denials data: ", data)
    return (
        <div>
            <h1>Payer Denials Table</h1>
        </div>
    )
}