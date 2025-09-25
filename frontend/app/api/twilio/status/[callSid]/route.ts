import { NextResponse } from 'next/server'
import twilio from 'twilio'

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID!,
  process.env.TWILIO_AUTH_TOKEN!
)

// For handling Twilio webhooks
export async function POST(request: Request) {
  const data = await request.formData()
  const callStatus = data.get('CallStatus')
  const callSid = data.get('CallSid')

  console.log(`Webhook: Call ${callSid} status updated to ${callStatus}`)
  
  return NextResponse.json({ success: true })
}

// For handling frontend polling
export async function GET(
  request: Request,
  { params }: { params: { callSid: string } }
) {
  try {
    const call = await client.calls(params.callSid).fetch()
    
    // Convert Twilio's status to our expected format
    let status = call.status.toLowerCase()
    
    // Twilio uses "in-progress" but sends it as "in_progress"
    if (status === "in_progress") {
      status = "in-progress"
    }

    return NextResponse.json({ status })
  } catch (error) {
    console.error('Failed to fetch call status:', error)
    return NextResponse.json(
      { error: 'Failed to fetch call status' },
      { status: 500 }
    )
  }
}
