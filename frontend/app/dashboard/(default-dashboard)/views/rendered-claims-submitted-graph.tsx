import { FilteringCardData } from "@/constants/types";
import ClaimsSubmittedComponent from "../components/claims-submitted-component";
import { fetchClaimsSubmittedData } from "../fetchers/fetch";

export default async function RenderedClaimsSubmittedGraph({dateFrom, dateTo, payers}: FilteringCardData) {
    const data = await fetchClaimsSubmittedData(dateFrom, dateTo, payers);
    return (
        <ClaimsSubmittedComponent data={data} />
    )
}