import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@/utils/supabase/client";
import { v4 as uuidv4 } from "uuid";

// Initialize Stripe with your secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const supabase = createClient();

export async function POST(req: NextRequest) {
    try {
        const { email, amount, method, note, claim_id } = await req.json();

        // 1. Create or retrieve a customer
        const customers = await stripe.customers.list({
            email: email,
            limit: 1,
        });

        let customer;
        if (customers.data.length > 0) {
            customer = customers.data[0];
        } else {
            customer = await stripe.customers.create({
                email: email,
            });
        }
        const payment_id = uuidv4();

        // 2. Create a new invoice
        const invoice = await stripe.invoices.create({
            customer: customer.id,
            collection_method: "send_invoice",
            days_until_due: 30, // Invoice due in 30 days, can be changed
            metadata: {
                payment_id: payment_id,
                // claim_id: claim_id,
            },
        });

        console.log("Invoice is: ", invoice)

        // 3. Add invoice items
        await stripe.invoiceItems.create({
            customer: customer.id,
            invoice: invoice.id,
            amount: Math.round(amount * 100), // Convert dollars to cents
            currency: "usd",
            description: method + " " + note,
        });

        // 4. Finalize and send the invoice
        const finalizedInvoice = await stripe.invoices.finalizeInvoice(
            invoice.id
        );

        const sentInvoice = await stripe.invoices.sendInvoice(invoice.id);

        console.log("Created sent invoice")

        console.log("invoice url is: ", sentInvoice.hosted_invoice_url)

        // // Store invoice details in Supabase
        // const { error: supabaseError } = await supabase
        //     .from("willow_payments")
        //     .insert({
        //         id: payment_id,
        //         amount: amount,
        //         method: method,
        //         note: note,
        //         claim_id: claim_id,
        //         status: "pending",
        //         stripe_invoice_url: sentInvoice.hosted_invoice_url,
        //     });

        // if (supabaseError) {
        //     console.error("Error storing invoice in Supabase:", supabaseError);
        //     // Continue execution since Stripe invoice was created successfully
        // }

        // 5. Return the invoice details
        return NextResponse.json({
            success: true,
            invoiceId: sentInvoice.id, 
            invoiceUrl: sentInvoice.hosted_invoice_url,
            paymentId: payment_id,
            // success: true,
            // invoiceId: sentInvoice.id,
            // invoiceUrl: sentInvoice.hosted_invoice_url,
            // amount: amount,
            dueDate: new Date(sentInvoice.due_date! * 1000), // Convert Unix timestamp to Date
        });
    } catch (error: any) {
        console.error("Error creating invoice:", error);
        return NextResponse.json(
            {
                success: false,
                error: error.message,
            },
            { status: 500 }
        );
    }
}
