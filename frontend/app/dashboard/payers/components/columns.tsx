"use client"
import { ColumnDef } from "@tanstack/react-table";
export interface PayerStats { 
    payer_name: string; 
    gross_collection_rate: number; 
    initial_denial_rate: number;
    time_to_pay: number;
    denial_recovery_rate: number; 
    patient_responsibility: number; 
    remit_volume: number; 
}

export const columns: ColumnDef<PayerStats>[] = [
    { 
        accessorKey: "payer_name", 
        header: "Payer",
    },
    { 
        accessorKey: "gross_collection_rate", 
        header: "Gross Collection Rate",
        cell: ({ row }) => { 
            const grades = [ 
                { grade: "A+", min: 36, color: "text-green-600" },
                { grade: "A", min: 32, color: "text-green-600"},
                { grade: "A-", min: 28, color: "text-green-600"},
                { grade: "B+", min: 24, color: "text-yellow-600"},
                { grade: "B", min: 20, color: "text-yellow-600"},
                { grade: "B-", min: 16, color: "text-yellow-600"},
                { grade: "C+", min: 12, color: "text-red-600"},
                { grade: "C", min: 8, color: "text-red-600"},
                { grade: "C-", min: 4, color: "text-red-600"},
                { grade: "F", min: 0, color: "text-red-600"}
            ]

            const grade = grades.find(g => row.original.gross_collection_rate >= g.min) || grades[grades.length - 1]
            return (
                <div className="flex flex-row items-center gap-x-2">
                    <div>{row.original.gross_collection_rate.toFixed(2)}%</div>
                    <div className={`font-bold ${grade.color}`}>
                        ({grade.grade})
                    </div>
                </div>
            )
        }
    },
    { 
        accessorKey: "initial_denial_rate", 
        header: "Initial Denial Rate",
        cell: ({ row }) => {
            const grades = [ 
                { grade: "A+", max: 4, color: "text-green-600" },
                { grade: "A", max: 8, color: "text-green-600"},
                { grade: "A-", max: 12, color: "text-green-600"},
                { grade: "B+", max: 16, color: "text-yellow-600"},
                { grade: "B", max: 20, color: "text-yellow-600"},
                { grade: "B-", max: 24, color: "text-yellow-600"},
                { grade: "C+", max: 28, color: "text-red-600"},
                { grade: "C", max: 32, color: "text-red-600"},
                { grade: "C-", max: 36, color: "text-red-600"},
                { grade: "F", max: Infinity, color: "text-red-600"}
            ]
            const grade = grades.find(g => row.original.initial_denial_rate <= g.max) || grades[grades.length - 1]
            const denialRate = row.original.initial_denial_rate;
            if (isNaN(denialRate)) {
                return <div className = "italic">Error Fetching Data</div>;
            }
            return <div className="flex flex-row items-center gap-x-2">
                <div>{denialRate.toFixed(2)}%</div>
                <div className={`font-bold ${grade.color}`}>
                    ({grade.grade})
                </div>
            </div>
        }
    },
    { 
        accessorKey: "time_to_pay", 
        header: "Time to Pay",
        cell: ({ row }) => {
            const grades = [
                { grade: "A+", max: 15, color: "text-green-600" },
                { grade: "A", max: 20, color: "text-green-600" },
                { grade: "A-", max: 25, color: "text-green-600" },
                { grade: "B+", max: 30, color: "text-yellow-600" },
                { grade: "B", max: 35, color: "text-yellow-600" },
                { grade: "B-", max: 40, color: "text-yellow-600" },
                { grade: "C+", max: 45, color: "text-red-600" },
                { grade: "C", max: 50, color: "text-red-600" },
                { grade: "C-", max: 55, color: "text-red-600" },
                { grade: "F", max: Infinity, color: "text-red-600" }
            ]
            const timeToPay = row.original.time_to_pay;
            const grade = grades.find(g => timeToPay <= g.max) || grades[grades.length - 1];
            return (
                <div className="flex flex-row items-center gap-x-2">
                    <div>{timeToPay.toFixed(1)} days</div>
                    <div className={`font-bold ${grade.color}`}>
                        ({grade.grade})
                    </div>
                </div>
            )
        }
    },
    { 
        accessorKey: "denial_recovery_rate", 
        header: "Denial Recovery Rate",
        cell: ({ row }) => {
            const grades = [
                { grade: "A+", max: 100, color: "text-green-600" },
                { grade: "A", max: 95, color: "text-green-600" },
                { grade: "A-", max: 90, color: "text-green-600" },
                { grade: "B+", max: 85, color: "text-yellow-600" },
                { grade: "B", max: 80, color: "text-yellow-600" },
                { grade: "B-", max: 75, color: "text-yellow-600" },
                { grade: "C+", max: 70, color: "text-red-600" },
                { grade: "C", max: 65, color: "text-red-600" },
                { grade: "C-", max: 60, color: "text-red-600" },
                { grade: "F", max: 0, color: "text-red-600" }
            ]
            const denialRecoveryRate = row.original.denial_recovery_rate;
            const grade = grades.find(g => denialRecoveryRate >= g.max) || grades[grades.length - 1];
            return (
                <div className="flex flex-row items-center gap-x-2">
                    <div>{denialRecoveryRate.toFixed(2)}%</div>
                    <div className={`font-bold ${grade.color}`}>
                        ({grade.grade})
                    </div>
                </div>
            )
        }
    },
    { 
        accessorKey: "remit_volume", 
        header: "Remit Volume",
    }
]