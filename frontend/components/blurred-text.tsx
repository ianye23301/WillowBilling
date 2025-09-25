"use client"
import React, { useMemo, useCallback } from "react"
import { useUser } from "@/app/providers"

const BlurredText = React.memo(({ text }: { text: string }) => { 
    const { user, loading: isLoading } = useUser();

    const shouldBlur = useMemo(() => {
        return !isLoading && user?.facility === "Willow Medical Group"
    }, [isLoading, user?.facility]);
    const renderContent = useCallback(() => {
        if (shouldBlur) {
            return <div className="blur-md transition-all duration-300 ease-in">{text}</div>;
        }
        return <div className="transition-all duration-300 ease-in">{text}</div>;
    }, [shouldBlur, text]);

    return (
        <div>
            {isLoading ? (
                <div className="h-4 w-16 blur-md"></div>
            ) : (
                <div className="transition-opacity duration-300 ease-in opacity-100">
                    {renderContent()}
                </div>
            )}
        </div>
    );
});


BlurredText.displayName = 'BlurredText';

export default BlurredText;
