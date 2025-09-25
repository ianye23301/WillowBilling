"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
    getLifeCycles,
    groupClaimsByTransactionDate,
} from "../fetchers/functions";
import { ClaimLifecycle, Claim } from "@/constants/types";
import { LoadingOverlay } from "@/components/LoadingOverlay";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHeader,
    TableRow,
    TableHead,
} from "@/components/ui/table";
import { createDateFromYYYYMMDD } from "@/functions/dates";
import { claimStatusCodes, denialCodesMap, outpatientRemarkMappings } from "../../../../constants/mappings";
import RemitTable from "./Claim";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { parseName } from "../fetchers/functions";
import { useUser } from "@/app/providers";

export default function ClaimDetails() {
    const pathname = usePathname(); // Get the current path
    const { user, loading: userLoading } = useUser();
    const [lifecycle, setLifecycle] = useState<ClaimLifecycle | null>(null);
    const [latestClaims, setLatestClaims] = useState<Claim[]>([]);
    const [claimGroups, setClaimGroups] = useState<any | null>(null);

    useEffect(() => {
        const fetch = async () => {
            if (pathname) {
                // Extract the full path after '/claims/'
                const path = pathname.split("/claims/")[1];
                if (path) {
                    // Split the path by '-' to separate name and date
                    const segments = path.split("%7C");
                    const extractedPayer = segments.pop()?.split("@").join(" ")
                    const extractedDate = segments.pop(); // Remove the last part (date)
                    const extractedName = segments.pop()?.split("-").join(" ");

                    // The date is the last segment
                    console.log(segments)
                    // const extractedDate = segments.pop(); // Remove the last part (date)
                    // console.log(extractedName)
                    let data = await getLifeCycles(
                        parseInt(extractedDate!),
                        parseInt(extractedDate!),
                        extractedName,
                        extractedPayer
                    );
                    console.log(data)
                    console.log(extractedName)
                    if (data.length > 1) {
                        data = data.filter((claim: any) =>
                            claim.patientName.replace(/\s+/g, ' ').trim().toLowerCase() === extractedName?.replace(/\s+/g, ' ').trim().toLowerCase()
                        );
                    }
                    setLifecycle(data[0]);
                }
            }
        };
        fetch();
    }, [pathname]);

    useEffect(() => {
        if (lifecycle) {
            const latestTransactionDate = Math.max(
                ...lifecycle.claims.map((c) => c.transaction_date)
            );
            const latestClaims = lifecycle.claims.filter(
                (c) => c.transaction_date === latestTransactionDate
            );
            let prioritizedClaims = latestClaims.filter((c) => c.status === 1);

            if (prioritizedClaims.length === 0) {
                // If no status 1 claims, filter for status 2
                prioritizedClaims = latestClaims.filter((c) => c.status === 2);
            }

            if (prioritizedClaims.length === 0) {
                // If no status 1 or status 2 claims, fallback to all latest claims
                prioritizedClaims = latestClaims;
            }

            setLatestClaims(prioritizedClaims);
            setClaimGroups(groupClaimsByTransactionDate(lifecycle.claims));
            console.log(claimGroups);
        }
    }, [lifecycle]);

    const groupClaimsByTransactionDateAndStatus = (claims: Claim[]) => {
        return claims.reduce((groupedClaims, claim) => {
            const { transaction_date, status } = claim;
            const key = `${transaction_date}-${status}`; // Group by both transaction date and status

            if (!groupedClaims[key]) {
                groupedClaims[key] = [];
            }

            groupedClaims[key].push(claim);
            return groupedClaims;
        }, {} as { [key: string]: Claim[] });
    };

    return (
        <div>
            {!lifecycle || !latestClaims || !claimGroups ? (
                <LoadingOverlay />
            ) : (
                <div>
                    <CardHeader className="pb-0">
                        <div className="text-2xl font-bold pb-2">
                            {!userLoading && user?.facility === 'Willow Medical Group' && <span className="blur-md select-none">
                                {parseName(lifecycle?.patientName)}
                            </span>}
                            {!userLoading && user?.facility !== 'Willow Medical Group' && parseName(lifecycle?.patientName)}
                        </div>
                        <div className="text-sm text-gray-500">
                            <span className="">
                                Service Date{" "}
                                {lifecycle?.serviceDate
                                    ? createDateFromYYYYMMDD(
                                        lifecycle.serviceDate.toString()
                                    ).toLocaleDateString()
                                    : "N/A"}
                            </span>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 mb-4">
                            <Card className="p-1">
                                <CardHeader className="p-0 mb-1">
                                    {" "}
                                    {/* Reduced the bottom margin */}
                                    <CardTitle className="text-sm font-medium text-gray-500 capitalize">
                                        Charged
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-0 pt-1">
                                    {" "}
                                    {/* Reduced padding */}
                                    <div className="text-2xl font-bold">
                                        ${lifecycle?.totalBilled.toFixed(2)}
                                    </div>
                                </CardContent>
                            </Card>
                            <Card className="p-1">
                                <CardHeader className="p-0 mb-1">
                                    {" "}
                                    {/* Reduced the bottom margin */}
                                    <CardTitle className="text-sm font-medium text-gray-500 capitalize">
                                        Allowed
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-0 pt-1">
                                    {" "}
                                    {/* Reduced padding */}
                                    <div className="text-2xl font-bold">
                                        ${lifecycle?.totalPaid.toFixed(2)}
                                    </div>
                                </CardContent>
                            </Card>
                            <Card className="p-1">
                                <CardHeader className="p-0 mb-1">
                                    {" "}
                                    {/* Reduced the bottom margin */}
                                    <CardTitle className="text-sm font-medium text-gray-500 capitalize">
                                        Total Patient Responsibility
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-0 pt-1">
                                    {" "}
                                    {/* Reduced padding */}
                                    <div className="text-2xl font-bold">
                                        $
                                        {lifecycle?.totalPatientResponsibility.toFixed(
                                            2
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                            <Card className="p-1">
                                <CardHeader className="p-0 mb-1">
                                    {" "}
                                    {/* Reduced the bottom margin */}
                                    <CardTitle className="text-sm font-medium text-gray-500 capitalize">
                                        Current Status
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-0 pt-1">
                                    {" "}
                                    {/* Reduced padding */}
                                    <div className="text-2xl font-bold">
                                        {
                                            claimStatusCodes[
                                            lifecycle?.final_status
                                            ]
                                        }
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                        <Card>
                            <div className="bg-gray-50 rounded-t-xl pl-3 pr-3 py-2 text-sm flex items-center justify-between">
                                <div className="font-medium">
                                    Current Claim, filed to{" "}
                                    {lifecycle.payerName} (ID:{" "}
                                    {lifecycle.patientId})
                                </div>
                                <Card
                                    className="p-2 cursor-pointer"
                                    onClick={() =>
                                        toast.error(
                                            "Sorry! This feature is coming soon."
                                        )
                                    }
                                >
                                    View Details
                                </Card>
                            </div>
                            <Table className="p-4">
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="">Code</TableHead>
                                        <TableHead>Modifiers</TableHead>
                                        <TableHead>Service Date</TableHead>
                                        <TableHead>Charged</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody className="">
                                    {latestClaims.map((claim, i) =>
                                        claim.services
                                            .sort((a, b) =>
                                                a.procedureCode.localeCompare(
                                                    b.procedureCode
                                                )
                                            ) // Sort services by procedureCode
                                            .map((service, k) => (
                                                <TableRow
                                                    key={`${i}-${k}`}
                                                    className="p-4"
                                                >
                                                    <TableCell className="p-3">
                                                        {service.procedureCode}
                                                    </TableCell>{" "}
                                                    {/* Example of service data */}
                                                    <TableCell>
                                                        {service.modifiers.join(
                                                            ", "
                                                        )}
                                                    </TableCell>{" "}
                                                    {/* Example of service data */}
                                                    <TableCell>
                                                        {createDateFromYYYYMMDD(
                                                            claim.serviceDate.toString()
                                                        ).toLocaleDateString()}
                                                    </TableCell>
                                                    <TableCell>
                                                        $
                                                        {service.billedAmount.toFixed(
                                                            2
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                    )}
                                </TableBody>
                            </Table>
                        </Card>

                        <Card className="my-4">
                            <div className="bg-gray-50 rounded-t-xl py-4 pl-3 text-sm">
                                <div className="font-medium">
                                    Remittance History
                                </div>
                            </div>
                            {Object.entries(
                                claimGroups as {
                                    [key: string]: {
                                        [status: number]: Claim[];
                                    };
                                }
                            ) // Grouped by both transaction_date and status
                                .sort(([keyA], [keyB]) => {
                                    const [dateA, statusA] = keyA.split("-");
                                    const [dateB, statusB] = keyB.split("-");

                                    // Sort by transaction date (descending)
                                    const dateComparison = Number(dateB) - Number(dateA);
                                    if (dateComparison !== 0) return dateComparison;

                                    // Status hierarchy for sorting when dates are the same
                                    const statusHierarchy: { [key: string]: number } = {
                                        '1': 1,
                                        '2': 2,
                                        '22': 3,
                                        '4': 4,
                                    };

                                    const rankA = statusHierarchy[statusA] ?? Number.MAX_SAFE_INTEGER;
                                    const rankB = statusHierarchy[statusB] ?? Number.MAX_SAFE_INTEGER;

                                    return rankA - rankB;
                                })
                                .map(
                                    (
                                        [transactionDate, statusGroup],
                                        i,
                                        array
                                    ) => {
                                        const allClaimsForDate =
                                            Object.values(statusGroup).flat();

                                        // Collect unique adjustment codes and remark codes
                                        const uniqueAdjustmentCodes =
                                            new Set<string>();
                                        const uniqueRemarkCodes =
                                            new Set<string>();

                                        allClaimsForDate.forEach((claim) => {
                                            claim.services.forEach(
                                                (service) => {
                                                    service.adjustments.forEach(
                                                        (adjustment) => {
                                                            uniqueAdjustmentCodes.add(
                                                                `${adjustment.group_code}-${adjustment.reason_code}`
                                                            );
                                                        }
                                                    );
                                                    service.remarks.forEach(
                                                        (remark) => {
                                                            uniqueRemarkCodes.add(
                                                                remark.remark_code
                                                            );
                                                        }
                                                    );
                                                }
                                            );
                                        });

                                        // Convert the Sets into arrays for rendering
                                        const adjustmentCodesArray = Array.from(
                                            uniqueAdjustmentCodes
                                        );
                                        const remarkCodesArray =
                                            Array.from(uniqueRemarkCodes);

                                        return (
                                            <div className="mb-4" key={i}>
                                                <Separator />

                                                <div className="px-4 py-3">
                                                    <CardTitle className="py-3">
                                                        Remit #
                                                        {array.length - i}{" "}
                                                        {/* Calculate remit number in descending order */}
                                                    </CardTitle>
                                                    <CardDescription>
                                                        <CardDescription>
                                                            Status:{" "}
                                                            {
                                                                claimStatusCodes[
                                                                allClaimsForDate[0]
                                                                    .status
                                                                ]
                                                            }
                                                        </CardDescription>
                                                    </CardDescription>
                                                    <CardDescription className="py-2">
                                                        Transaction Date:{" "}
                                                        {createDateFromYYYYMMDD(
                                                            transactionDate
                                                        ).toLocaleDateString()}
                                                    </CardDescription>
                                                    <CardDescription className="pb-2">
                                                        Submitted To:{" "}
                                                        {
                                                            allClaimsForDate[0]
                                                                .payer_name
                                                        }
                                                    </CardDescription>
                                                    <CardDescription className="">
                                                        Invoice #:{" "}
                                                        {
                                                            allClaimsForDate[0]
                                                                .claim_id
                                                        }
                                                    </CardDescription>
                                                </div>

                                                {/* Render the claims table */}
                                                <RemitTable
                                                    claims={allClaimsForDate}
                                                />

                                                {/* Legend for adjustment codes and remark codes */}
                                                <div className="py-4">
                                                    {adjustmentCodesArray.length >
                                                        0 && (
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

                                                    {remarkCodesArray.length >
                                                        0 && (
                                                            <>
                                                                <div className="font-medium mt-4 px-4">
                                                                    Remark Codes
                                                                </div>
                                                                {remarkCodesArray.map((code, idx) => {
                                                                    // Remove commas and spaces from the remark code
                                                                    const sanitizedCode = code.replace(/[, ]/g, "");

                                                                    return (
                                                                        <div className="text-sm px-4 py-2" key={`remark-${idx}`}>
                                                                            {sanitizedCode}:{" "}
                                                                            {
                                                                                outpatientRemarkMappings[sanitizedCode as keyof typeof outpatientRemarkMappings]
                                                                            }
                                                                        </div>
                                                                    );
                                                                })}
                                                            </>
                                                        )}
                                                </div>
                                            </div>
                                        );
                                    }
                                )}
                        </Card>
                    </CardContent>
                </div>
            )}
        </div>
    );
}
