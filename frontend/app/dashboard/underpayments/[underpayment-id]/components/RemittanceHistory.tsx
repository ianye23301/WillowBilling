import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { createDateFromYYYYMMDD } from "@/functions/dates";
import { denialCodesMap, claimStatusCodes, outpatientRemarkMappings } from "@/constants/mappings";
import RemitTable from "../Claim";
import { Claim } from "@/constants/types";

interface RemittanceHistoryProps {
    claimGroups: {
        [key: string]: {
            [status: number]: Claim[];
        };
    };
}

export default function RemittanceHistory({
    claimGroups,
}: RemittanceHistoryProps) {
    return (
        <Card className="my-4">
            <div className="bg-gray-50 rounded-t-xl py-4 pl-3 text-sm">
                <div className="font-medium">Remittance History</div>
            </div>
            {Object.entries(claimGroups)
                .sort(
                    ([keyA], [keyB]) =>
                        Number(keyB.split("-")[0]) - Number(keyA.split("-")[0])
                )
                .map(([transactionDate, statusGroup], i, array) => {
                    const allClaimsForDate = Object.values(statusGroup).flat();

                    const uniqueAdjustmentCodes = new Set<string>();
                    const uniqueRemarkCodes = new Set<string>();

                    allClaimsForDate.forEach((claim) => {
                        claim.services.forEach((service) => {
                            service.adjustments.forEach((adjustment) => {
                                uniqueAdjustmentCodes.add(
                                    `${adjustment.group_code}-${adjustment.reason_code}`
                                );
                            });
                            service.remarks.forEach((remark) => {
                                uniqueRemarkCodes.add(remark.remark_code);
                            });
                        });
                    });

                    const adjustmentCodesArray = Array.from(
                        uniqueAdjustmentCodes
                    );
                    const remarkCodesArray = Array.from(uniqueRemarkCodes);

                    return (
                        <div className="mb-4" key={i}>
                            <Separator />

                            <div className="px-4 py-3">
                                <CardTitle className="py-3">
                                    Remit #{array.length - i}
                                </CardTitle>
                                <CardDescription>
                                    Status:{" "}
                                    {
                                        claimStatusCodes[
                                            allClaimsForDate[0].status
                                        ]
                                    }
                                </CardDescription>
                                <CardDescription className="py-2">
                                    Transaction Date:{" "}
                                    {createDateFromYYYYMMDD(
                                        transactionDate
                                    ).toLocaleDateString()}
                                </CardDescription>
                                <CardDescription className="">
                                    Submitted To:{" "}
                                    {allClaimsForDate[0].payer_name}
                                </CardDescription>
                            </div>

                            <RemitTable claims={allClaimsForDate} />

                            <div className="py-4">
                                {adjustmentCodesArray.length > 0 && (
                                    <>
                                        <div className="font-medium px-4">
                                            Adjustment Codes
                                        </div>
                                        {adjustmentCodesArray.map(
                                            (code, idx) => (
                                                <div
                                                    className="text-sm px-4 py-2"
                                                    key={`adjustment-${idx}`}
                                                >
                                                    {code}:{" "}
                                                    {
                                                        denialCodesMap[
                                                            code.split('-')[1] as keyof typeof denialCodesMap
                                                        ]
                                                    }
                                                </div>
                                            )
                                        )}
                                    </>
                                )}

                                {remarkCodesArray.length > 0 && (
                                    <>
                                        <div className="font-medium mt-4 px-4">
                                            Remark Codes
                                        </div>
                                        {remarkCodesArray.map((code, idx) => (
                                            <div
                                                className="text-sm px-4 py-2"
                                                key={`remark-${idx}`}
                                            >
                                                {code}:{" "}
                                                {
                                                    outpatientRemarkMappings[
                                                        code as keyof typeof outpatientRemarkMappings
                                                    ]
                                                }
                                            </div>
                                        ))}
                                    </>
                                )}
                            </div>
                        </div>
                    );
                })}
        </Card>
    );
}
