import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ClaimLifecycle } from "@/constants/types";

interface ClaimComparisonProps {
    originalClaim: ClaimLifecycle;
    similarClaim: ClaimLifecycle;
    chargedAmount: number | null;
    expectedAmount: number | null;
    paidAmount: number | null;
    variance: number | null;
}

export default function ClaimComparison({
    originalClaim,
    similarClaim,
    chargedAmount,
    expectedAmount,
    paidAmount,
    variance,
}: ClaimComparisonProps) {
    return (
        <Card className="my-4">
            <CardHeader>
                <CardTitle>Claim Comparison Analysis</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="mb-4">
                    This analysis compares your original claim with a similar
                    claim that received higher reimbursement. Understanding
                    these differences can help identify potential areas for
                    improvement in your billing process.
                </p>

                <h3 className="text-lg font-semibold mb-2">
                    Key Observations:
                </h3>
                <ul className="list-disc pl-6 mb-4">
                    <li>
                        Your claim was charged at ${chargedAmount?.toFixed(2)},
                        but only paid ${paidAmount?.toFixed(2)}.
                    </li>
                    <li>
                        Based on similar claims, the expected reimbursement was
                        ${expectedAmount?.toFixed(2)}.
                    </li>
                    <li>
                        This results in a variance of ${variance?.toFixed(2)},
                        which represents potential lost revenue.
                    </li>
                    <li>
                        The similar claim with higher reimbursement was for
                        patient {similarClaim.patientName}, also billed to{" "}
                        {similarClaim.payerName}.
                    </li>
                </ul>

                <h3 className="text-lg font-semibold mb-2">
                    Possible Reasons for Underpayment:
                </h3>
                <ol className="list-decimal pl-6 mb-4">
                    <li>
                        Incorrect coding: Ensure all services are coded
                        accurately and to the highest level of specificity.
                    </li>
                    <li>
                        Missing modifiers: Check if any applicable modifiers
                        were omitted that could affect reimbursement.
                    </li>
                    <li>
                        Incomplete documentation: Verify that all necessary
                        documentation was included to support the billed
                        services.
                    </li>
                    <li>
                        Contractual issues: Review your contract with the payer
                        to ensure compliance with agreed-upon rates.
                    </li>
                    <li>
                        Payer error: Sometimes, payers make mistakes in
                        processing claims. Don&apos;t hesitate to appeal if you
                        suspect an error.
                    </li>
                </ol>

                <h3 className="text-lg font-semibold mb-2">Next Steps:</h3>
                <ol className="list-decimal pl-6">
                    <li>
                        Review the original claim thoroughly, comparing it with
                        the similar, higher-paid claim.
                    </li>
                    <li>
                        Identify any differences in coding, modifiers, or
                        documentation between the two claims.
                    </li>
                    <li>
                        If discrepancies are found, prepare an appeal with
                        corrected information and supporting documentation.
                    </li>
                    <li>
                        Consider reaching out to the payer for clarification on
                        the reason for underpayment.
                    </li>
                    <li>
                        Use insights from this comparison to improve future
                        billing practices and prevent similar underpayments.
                    </li>
                </ol>
            </CardContent>
        </Card>
    );
}
