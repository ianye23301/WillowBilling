"use client";
import { ClaimLifecycle, Claim } from "@/constants/types";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHeader,
    TableRow,
    TableHead,
} from "@/components/ui/table";
import { createDateFromYYYYMMDD } from "@/functions/dates";
import RemittanceHistory from "./RemittanceHistory";
import { useUser } from "@/app/providers";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface CompClaimLifecycleViewProps {
    title: string;
    lifecycle: ClaimLifecycle;
    latestClaims: Claim[];
    claimGroups: any;
    otherHashLifecycles: ClaimLifecycle[];
    selectedComparison: string;
    onComparisonChange: (value: string) => void;
}

export default function CompClaimLifeCycleView({
    title,
    lifecycle,
    latestClaims,
    claimGroups,
    otherHashLifecycles,
    selectedComparison,
    onComparisonChange,
}: CompClaimLifecycleViewProps) {
    const { user, loading: userLoading } = useUser();

    return (
        <div>
            <CardHeader className="pb-0">
                <div className="text-xl font-bold pb-2">{title}</div>
                <div className="text-sm text-gray-500">
                    {!userLoading &&
                    user?.facility === "Willow Medical Group" ? (
                        <span className="blur-sm">
                            Patient: {lifecycle.patientName}
                        </span>
                    ) : (
                        <span>Patient: {lifecycle.patientName}</span>
                    )}
                    <br />
                    <span>
                        Service Date:{" "}
                        {lifecycle.serviceDate
                            ? createDateFromYYYYMMDD(
                                  lifecycle.serviceDate.toString()
                              ).toLocaleDateString()
                            : "N/A"}
                    </span>
                </div>
                <div className="mt-4">
                    <Select
                        onValueChange={onComparisonChange}
                        value={selectedComparison}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select a comparison" />
                        </SelectTrigger>
                        <SelectContent>
                            {otherHashLifecycles?.map((lifecycle, index) => (
                                <SelectItem
                                    key={index}
                                    value={index.toString()}
                                >
                                    {lifecycle.patientName}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </CardHeader>
            <CardContent>
                <Card>
                    <div className="bg-gray-50 rounded-t-xl pl-3 pr-3 py-2 text-sm">
                        <div className="font-medium">
                            Current Claim, filed to {lifecycle.payerName} (ID:{" "}
                            {lifecycle.patientId})
                        </div>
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
                                    )
                                    .map((service, k) => (
                                        <TableRow
                                            key={`${i}-${k}`}
                                            className="p-4"
                                        >
                                            <TableCell className="p-3">
                                                {service.procedureCode}
                                            </TableCell>
                                            <TableCell>
                                                {service.modifiers.join(", ")}
                                            </TableCell>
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
                <RemittanceHistory claimGroups={claimGroups} />
            </CardContent>
        </div>
    );
}
