// app/api/webhook/stripe/route.ts
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@/utils/supabase/client";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
const supabase = createClient();

export async function POST(req: Request) {
    const body = await req.text();
    const signature = headers().get("stripe-signature")!;

    try {
        // Verify the webhook signature
        const event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET!
        );

        // Handle different event types
        switch (event.type) {
            case "invoice.paid":
                const invoice = event.data.object as Stripe.Invoice;

                // Get customer details from the invoice
                const customer = await stripe.customers.retrieve(
                    invoice.customer as string
                );

                // You can access user details from the invoice and customer objects:
                const paymentData = {
                    invoiceId: invoice.id,
                    customerId: invoice.customer,
                    customerEmail:
                        invoice.customer_email ||
                        (customer as Stripe.Customer).email,
                    amountPaid: invoice.amount_paid / 100, // Convert cents to dollars
                    paymentDate: new Date(
                        invoice.status_transitions?.paid_at! * 1000
                    ),
                };

                // update payment status
                const { error } = await supabase
                    .from("willow_payments")
                    .update({
                        status: "paid",
                        payment_date: paymentData.paymentDate,
                    })
                    .eq("id", invoice.metadata?.payment_id || "");

                if (error) {
                    console.error("Error updating payment status:", error);
                }

                break;

            case "invoice.payment_failed":
                const failedInvoice = event.data.object as Stripe.Invoice;
                console.log("Payment failed for invoice:", failedInvoice.id);
                // Handle failed payment (e.g., notify admin, mark as unpaid in database)
                break;
        }

        return NextResponse.json({ received: true });
    } catch (error) {
        console.error("Webhook error:", error);
        return NextResponse.json(
            { error: "Webhook handler failed" },
            { status: 400 }
        );
    }
}
