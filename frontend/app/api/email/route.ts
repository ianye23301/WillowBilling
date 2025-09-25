import { Resend } from 'resend';
import { createClient } from '@/utils/supabase/server'
import Stripe from 'stripe';

const resend = new Resend(process.env.RESEND_API_KEY);
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);


async function getPatientInvoices(patientId: string): Promise<Array<{
  invoiceUrl: string;
  claim: {
    id: string;
    date_of_service: string;
    provider: string;
    charge: number;
  };
}>> {
  // Get all claims for this patient
  const supabase = createClient()
  const { data: claims } = await supabase
    .from('willow_claims')
    .select('id, date_of_service, provider, charge')
    .eq('patient_id', patientId)

  if (!claims?.length) {
    throw new Error('No claims found for patient')
  }

  // Get all payments and their stripe invoice URLs for these claims
  const { data: payments, error: paymentsError } = await supabase
    .from('willow_payments')
    .select('stripe_invoice_url, claim_id')
    .in('claim_id', claims.map(claim => claim.id))

  if (paymentsError) {
    throw paymentsError
  }

  // Map payments to include claim details
  return payments
    .map(payment => ({
      invoiceUrl: payment.stripe_invoice_url,
      claim: claims.find(claim => claim.id === payment.claim_id)
    }))
    .filter((payment): payment is { invoiceUrl: string; claim: NonNullable<typeof payment.claim> } => 
      !!payment.invoiceUrl && !!payment.claim
    ); // Type guard ensures both invoiceUrl and claim exist
}

export async function POST(request: Request) {

  try {
    const { patientId, patientName, balance, email } = await request.json()


    const invoices = await getPatientInvoices(patientId)

    // Send email
    const { data, error } = await resend.emails.send({
      from: 'support@seewillow.com',
      to: email,
      subject: 'Outstanding Balance Payment Request',
      html: `
        <div>
          <h2>Hello ${patientName},</h2>
          <p>This is a reminder about your outstanding balance.</p>
          <p>Here are your outstanding invoices:</p>
          
          ${invoices.map(invoice => `
            <div style="margin: 16px 0; padding: 16px; border: 1px solid #e5e7eb; border-radius: 8px;">
              <p style="margin: 4px 0"><strong>Date of Service:</strong> ${new Date(invoice.claim.date_of_service).toLocaleDateString()}</p>
              <p style="margin: 4px 0"><strong>Provider:</strong> ${invoice.claim.provider}</p>
              <p style="margin: 4px 0"><strong>Charge:</strong> $${invoice.claim.charge}</p>
              <a href="${invoice.invoiceUrl}" style="
                background-color: #7c3aed;
                color: white;
                padding: 8px 16px;
                text-decoration: none;
                border-radius: 6px;
                display: inline-block;
                margin: 8px 0;
                font-size: 14px;
              ">
                View Invoice
              </a>
            </div>
          `).join('')}

          <p>If you have any questions, please don't hesitate to contact us.</p>
        </div>
      `,
    });

    if (error) {
      throw error;
    }

    // // Log email sent in Supabase
    // await supabase
    //   .from('email_logs')
    //   .insert([
    //     {
    //       patient_name: patientName,
    //       email,
    //       payment_link: "https://test.com",
    //       amount: balance,
    //       status: 'sent'
    //     }
    //   ]);

    return Response.json({ success: true });
  } catch (error) {
    console.error('Email sending failed:', error);
    return Response.json(
      { error: error },
      { status: 500 }
    );
  }
}
