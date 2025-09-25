"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
    getLifeCycles,
    groupClaimsByTransactionDate,
    getUnderpaymentCardData,
    getLifeCycleByLinker,
    getOtherHashData,
} from "../helper/functions";
import { ClaimLifecycle, Claim } from "@/constants/types";
import { LoadingOverlay } from "@/components/LoadingOverlay";
import { CardContent, CardHeader } from "@/components/ui/card";
import UnderpaymentCard from "./components/UnderpaymentCard";
import ClaimLifecycleView from "./components/ClaimLifecycleView";
import ClaimComparison from "./components/ClaimComparison";
import { useUser } from "@/app/providers";
import CompClaimLifeCycleView from "./components/CompClaimLifeCycleView";

export default function ClaimDetails() {
    const pathname = usePathname();

    // Lifecycle Data
    const [lifecycle, setLifecycle] = useState<ClaimLifecycle | null>(null);
    const [latestClaims, setLatestClaims] = useState<Claim[]>([]);
    const [claimGroups, setClaimGroups] = useState<any | null>(null);

    // Hash Lifecycle Data
    const [hashLifecycle, setHashLifecycle] = useState<ClaimLifecycle | null>(
        null
    );
    const [hashLatestClaims, setHashLatestClaims] = useState<Claim[]>([]);
    const [hashClaimGroups, setHashClaimGroups] = useState<any | null>(null);

    // Other Hash Lifecycle Data
    const [otherHashLifecycles, setOtherHashLifecycles] = useState<
        ClaimLifecycle[] | null
    >(null);

    // Underpayment Card Data
    const [chargedAmount, setChargedAmount] = useState<number | null>(null);
    const [paidAmount, setPaidAmount] = useState<number | null>(null);
    const [variance, setVariance] = useState<number | null>(null);
    const [expectedAmount, setExpectedAmount] = useState<number | null>(null);

    // New state for selected comparison
    const [selectedComparison, setSelectedComparison] = useState<string>("0"); // Default to "0"

    useEffect(() => {
        const fetch = async () => {
            if (pathname) {
                // Extract the full path after '/underpayments/'
                const path = pathname.split("/underpayments/")[1];
                console.log("path", path);
                if (path) {
                    // Split the path by '-' to separate name, date, and linkers
                    const segments = path.split("-");
                    // The second UUID is the last 5 segments
                    const linker = segments.slice(-5).join("-");
                    // Remove the second UUID segments
                    segments.splice(-5);
                    // The first UUID is now the last 5 segments
                    const hashLinker = segments.slice(-5).join("-");
                    // Remove the first UUID segments
                    segments.splice(-5);
                    // The date is now the last segment
                    const extractedDate = segments.pop();
                    // The remaining segments form the name
                    const extractedName = segments.join(" ");
                    // console.log("Linker:", linker);

                    const fetchedOtherHashLifecycles = await getOtherHashData(
                        hashLinker
                    );

                    // console.log("OTHER HASH LIFECYCLES:", otherHashLifecycles);

                    const filteredOtherHashLifecycles =
                        fetchedOtherHashLifecycles?.filter(
                            (lifecycle): lifecycle is ClaimLifecycle =>
                                lifecycle !== null
                        ) || [];

                    setOtherHashLifecycles(filteredOtherHashLifecycles);

                    // Set initial selectedComparison to "0" if there are lifecycles
                    if (filteredOtherHashLifecycles.length > 0) {
                        setSelectedComparison("0"); // Index 0
                        setHashLifecycle(filteredOtherHashLifecycles[0]);

                        const underpaymentCardData =
                            await getUnderpaymentCardData(
                                parseInt(extractedDate!),
                                extractedName,
                                hashLinker,
                                linker
                            );

                        if (underpaymentCardData) {
                            setChargedAmount(
                                underpaymentCardData.chargedAmount
                            );
                            setPaidAmount(underpaymentCardData.paidAmount);
                            setVariance(underpaymentCardData.variance);
                            setExpectedAmount(
                                underpaymentCardData.expectedAmount
                            );
                        }
                    }

                    const data = await getLifeCycles(
                        parseInt(extractedDate!),
                        parseInt(extractedDate!),
                        extractedName
                    );

                    setLifecycle(data[0]);

                    const hashLifecycleResult = await getLifeCycleByLinker(
                        hashLinker
                    );

                    // console.log("SUPABASE CALL:", hashLifecycleResult);

                    // setHashLifecycle(hashLifecycleResult);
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
                prioritizedClaims = latestClaims.filter((c) => c.status === 2);
            }

            if (prioritizedClaims.length === 0) {
                prioritizedClaims = latestClaims;
            }

            setLatestClaims(prioritizedClaims);
            setClaimGroups(groupClaimsByTransactionDate(lifecycle.claims));

            // New logic for hashLifecycle
            if (hashLifecycle) {
                // console.log("HASHLIFE CYCLE IN THE USEFFECT:", hashLifecycle);
                const hashLatestTransactionDate = Math.max(
                    ...hashLifecycle.claims.map((c) => c.transaction_date)
                );
                const hashLatestClaims = hashLifecycle.claims.filter(
                    (c) => c.transaction_date === hashLatestTransactionDate
                );
                let hashPrioritizedClaims = hashLatestClaims.filter(
                    (c) => c.status === 1
                );

                if (hashPrioritizedClaims.length === 0) {
                    hashPrioritizedClaims = hashLatestClaims.filter(
                        (c) => c.status === 2
                    );
                }

                if (hashPrioritizedClaims.length === 0) {
                    hashPrioritizedClaims = hashLatestClaims;
                }

                // console.log("hashPrioritizedClaims:", hashPrioritizedClaims);
                setHashLatestClaims(hashPrioritizedClaims);

                // console.log("hashLifecycle.claims:", hashLifecycle.claims);
                const groupedHashClaims = groupClaimsByTransactionDate(
                    hashLifecycle.claims
                );
                // console.log("groupedHashClaims:", groupedHashClaims);
                setHashClaimGroups(groupedHashClaims);
            }
        }
    }, [lifecycle, hashLifecycle]);

    useEffect(() => {
        if (selectedComparison && otherHashLifecycles) {
            const index = parseInt(selectedComparison, 10);
            if (
                !isNaN(index) &&
                index >= 0 &&
                index < otherHashLifecycles.length
            ) {
                const selectedLifecycle = otherHashLifecycles[index];
                if (selectedLifecycle) {
                    console.log(
                        "Selected comparison lifecycle:",
                        selectedLifecycle
                    );
                    setHashLifecycle(selectedLifecycle);
                } else {
                    console.log(
                        "No matching lifecycle found for the selected comparison"
                    );
                }
            }
        }
    }, [selectedComparison, otherHashLifecycles]);

    const handleComparisonChange = (value: string) => {
        setSelectedComparison(value);
        // No need to setHashLifecycle here since the useEffect handles it
    };

    const renderConditions = {
        lifecycle: !!lifecycle,
        latestClaims: latestClaims.length > 0,
        claimGroups: !!claimGroups,
        hashLifecycle: !!hashLifecycle,
        hashLatestClaims: hashLatestClaims.length > 0,
        hashClaimGroups: !!hashClaimGroups,
        otherHashLifecycles: otherHashLifecycles
            ? otherHashLifecycles.length > 0
            : false,
    };

    return (
        <>
            {!Object.values(renderConditions).every(Boolean) ? (
                <LoadingOverlay />
            ) : (
                <div>
                    <CardHeader className="pb-0">
                        <div className="text-2xl font-bold pb-2">
                            Underpayment Comparison
                        </div>
                    </CardHeader>
                    <CardContent>
                        <UnderpaymentCard
                            chargedAmount={chargedAmount!}
                            expectedAmount={expectedAmount!}
                            paidAmount={paidAmount!}
                            variance={variance!}
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <ClaimLifecycleView
                                title="Original Claim"
                                lifecycle={lifecycle!}
                                latestClaims={latestClaims}
                                claimGroups={claimGroups!}
                            />
                            <CompClaimLifeCycleView
                                title="Similar Claim with Higher Reimbursement"
                                lifecycle={hashLifecycle!}
                                latestClaims={hashLatestClaims}
                                claimGroups={hashClaimGroups!}
                                otherHashLifecycles={otherHashLifecycles || []}
                                selectedComparison={selectedComparison}
                                onComparisonChange={handleComparisonChange}
                            />
                        </div>
                        <ClaimComparison
                            originalClaim={lifecycle!}
                            similarClaim={hashLifecycle!}
                            chargedAmount={chargedAmount!}
                            expectedAmount={expectedAmount!}
                            paidAmount={paidAmount!}
                            variance={variance!}
                        />
                    </CardContent>
                </div>
            )}
        </>
    );
}
