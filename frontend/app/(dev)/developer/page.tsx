"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useAuth } from "@/hooks/developer-auth";

const formSchema = z.object({
    password: z.string().min(1, {
        message: "Password is required.",
    }),
});

export default function DeveloperPage() {
    const [attempts, setAttempts] = useState(0);
    const [isDisabled, setIsDisabled] = useState(false);
    const [timeLeft, setTimeLeft] = useState(0);
    const [shake, setShake] = useState(false);
    const { isAuthenticated, login, logout } = useAuth();
    const router = useRouter();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            password: "",
        },
    });

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (isDisabled && timeLeft > 0) {
            timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
        } else if (timeLeft === 0) {
            setIsDisabled(false);
            setAttempts(0);
        }
        return () => clearTimeout(timer);
    }, [isDisabled, timeLeft]);

    useEffect(() => {
        if (isAuthenticated) {
            router.push("/developer/claims");
        }
    }, [isAuthenticated, router]);

    function onSubmit(values: z.infer<typeof formSchema>) {
        if (values.password === "allanianstevenlawrence") {
            login();
            router.push("/developer/claims");
        } else {
            setAttempts(attempts + 1);
            if (attempts + 1 >= 10) {
                setIsDisabled(true);
                setTimeLeft(300);
            }
            setShake(true);
            setTimeout(() => setShake(false), 500);
            form.reset();
        }
    }

    return (
        <div className="flex w-full items-center justify-center">
            <h1 className="text-2xl font-bold mb-4">Developer Access</h1>
            <Form {...form}>
                <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-8"
                >
                    <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Password</FormLabel>
                                <FormControl>
                                    <Input
                                        id="password-input"
                                        type="password"
                                        placeholder="Enter password"
                                        {...field}
                                        disabled={isDisabled}
                                        className={shake ? "shake" : ""}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button type="submit" disabled={isDisabled}>
                        {isDisabled ? `Disabled (${timeLeft}s)` : "Submit"}
                    </Button>
                </form>
            </Form>
            <style jsx global>{`
                @keyframes shake {
                    0% {
                        transform: translateX(0);
                    }
                    25% {
                        transform: translateX(-10px);
                    }
                    50% {
                        transform: translateX(10px);
                    }
                    75% {
                        transform: translateX(-10px);
                    }
                    100% {
                        transform: translateX(0);
                    }
                }
                .shake {
                    animation: shake 0.5s;
                }
            `}</style>
        </div>
    );
}
