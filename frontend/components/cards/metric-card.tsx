"use client"
import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { InfoIcon, ArrowUpIcon } from "lucide-react";
import { motion, useMotionValue, useTransform, animate, useSpring, AnimatePresence   } from "framer-motion";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";


interface MetricCardProps {
    title: string;
    value: string | number;
    change?: number;
    description?: string;
    info?: string;
    className?: string; 
}

const formatValue = (value: string | number): string => {
    if (typeof value === 'number') {
        return value.toLocaleString('en-US', { maximumFractionDigits: 2 });
    }
    if (value.startsWith('$')) {
        const numericValue = parseFloat(value.slice(1));
        return '$' + numericValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    return value;
};


const AnimatedValue: React.FC<{ value: string | number }> = ({ value }) => {
    const [prevValue, setPrevValue] = useState(0);
    const numericValue = typeof value === 'number' ? value : parseFloat(value.replace(/[^0-9.-]+/g, ""));
    const motionValue = useMotionValue(prevValue);
    const smoothValue = useSpring(motionValue, { damping: 60, stiffness: 500 });
    const rounded = useTransform(smoothValue, latest => formatValue(latest));

    useEffect(() => {
        setPrevValue(numericValue);
        const change = Math.abs(numericValue - prevValue);
        const isLargeNumber = Math.abs(numericValue) >= 100000;

        if (isLargeNumber) {
            // For large numbers, animate in two steps
            const hundredThousands = Math.floor(numericValue / 100000) * 100000;
            
            // First, quickly animate to the nearest hundred thousand
            animate(motionValue, hundredThousands, { 
                duration: 0.2,
                ease: "easeOut"
            }).then(() => {
                // Then, slowly animate to the final value
                animate(motionValue, numericValue, { 
                    duration: 0.4,
                    ease: "circOut"
                });
            });
        } else {
            // For smaller numbers, use a single animation
            const duration = Math.min(0.3 + change / 1000, 0.6);
            animate(motionValue, numericValue, { 
                duration: duration,
                ease: "circOut"
            });
        }
    }, [numericValue, prevValue, motionValue]);

    return (
        <motion.span style={{ display: 'inline-block' }}>
            {rounded}
        </motion.span>
    );
};

const MetricCard: React.FC<MetricCardProps> = ({
    title,
    value,
    change,
    description,
    info,
    className
}) => {
    return (
        <Card>
            <CardContent className={cn ("pt-5 p-5", className)}>
                <div className="flex justify-between items-start">
                    <h3 className="font-medium text-sm text-gray-500">
                        {title}
                    </h3>
                    <TooltipProvider delayDuration={100}>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <InfoIcon className="w-4 h-4 text-gray-400 cursor-pointer" />
                            </TooltipTrigger>
                            <TooltipContent>
                                <AnimatePresence>
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 10 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        {info || "No additional information available."}
                                    </motion.div>
                                </AnimatePresence>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>
                <div className="mt-2 flex items-baseline">
                    <span className="text-2xl font-semibold">
                        {typeof value === 'string' && value.startsWith('$') && '$'}
                        <AnimatedValue value={value} />
                        {typeof value === 'string' && value.endsWith('%') && '%'}
                    </span>

                </div>

                {/* <p className="mt-2 text-xs text-gray-500">{description}</p> */}
            </CardContent>
        </Card>
    );
};

export { MetricCard };
