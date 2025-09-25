"use client";

import { useState } from "react";
import { nullable } from "zod";

export default function StripeTestPage() {
    const [email, setEmail] = useState("");
    const [amount, setAmount] = useState("");
    const [description, setDescription] = useState("");
    const [result, setResult] = useState<any>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const response = await fetch("/api/v1/stripe/stripe-create", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email,
                    amount: parseFloat(amount),
                    method: "dummy method",
                    note: "dummy note",
                    claim_id: null,
                }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const text = await response.text();
            let data;
            try {
                data = JSON.parse(text);
            } catch (error) {
                console.error("Failed to parse JSON:", text);
                throw new Error("Invalid JSON response from server");
            }

            setResult(data);
        } catch (error) {
            console.error("Error:", error);
            setResult({
                error:
                    error instanceof Error
                        ? error.message
                        : "An unknown error occurred",
            });
        }
    };

    return (
        <div className="p-4">
            <h1 className="text-2xl font-bold mb-4">Stripe Invoice Test</h1>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="email" className="block">
                        Email:
                    </label>
                    <input
                        type="email"
                        id="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="border p-2 w-full"
                    />
                </div>
                <div>
                    <label htmlFor="amount" className="block">
                        Amount (USD):
                    </label>
                    <input
                        type="number"
                        id="amount"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        required
                        step="0.01"
                        min="0.01"
                        className="border p-2 w-full"
                    />
                </div>
                <div>
                    <label htmlFor="description" className="block">
                        Description:
                    </label>
                    <textarea
                        id="description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        required
                        className="border p-2 w-full"
                    />
                </div>
                <button
                    type="submit"
                    className="bg-blue-500 text-white px-4 py-2 rounded"
                >
                    Create Invoice
                </button>
            </form>
            {result && (
                <div className="mt-4">
                    <h2 className="text-xl font-semibold">Result:</h2>
                    <pre className="bg-gray-100 p-4 mt-2 rounded">
                        {JSON.stringify(result, null, 2)}
                    </pre>
                </div>
            )}
        </div>
    );
}
