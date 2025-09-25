import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface UnderpaymentCardProps {
    chargedAmount: number | null;
    expectedAmount: number | null;
    paidAmount: number | null;
    variance: number | null;
}

export default function UnderpaymentCard({
    chargedAmount,
    expectedAmount,
    paidAmount,
    variance,
}: UnderpaymentCardProps) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 mb-4">
            <Card className="p-1">
                <CardHeader className="p-0 mb-1">
                    <CardTitle className="text-sm font-medium text-gray-500 capitalize">
                        Charged
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0 pt-1">
                    <div className="text-2xl font-bold">
                        ${chargedAmount?.toFixed(2)}
                    </div>
                </CardContent>
            </Card>
            <Card className="p-1">
                <CardHeader className="p-0 mb-1">
                    <CardTitle className="text-sm font-medium text-gray-500 capitalize">
                        Expected
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0 pt-1">
                    <div className="text-2xl font-bold">
                        ${expectedAmount?.toFixed(2)}
                    </div>
                </CardContent>
            </Card>
            <Card className="p-1">
                <CardHeader className="p-0 mb-1">
                    <CardTitle className="text-sm font-medium text-gray-500 capitalize">
                        Allowed
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0 pt-1">
                    <div className="text-2xl font-bold">
                        ${paidAmount?.toFixed(2)}
                    </div>
                </CardContent>
            </Card>
            <Card className="p-1">
                <CardHeader className="p-0 mb-1">
                    <CardTitle className="text-sm font-medium text-gray-500 capitalize">
                        Variance
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0 pt-1">
                    <div className="text-2xl font-bold">
                        ${variance?.toFixed(2)}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
