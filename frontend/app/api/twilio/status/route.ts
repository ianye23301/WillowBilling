import { NextResponse } from 'next/server'
import twilio from 'twilio'

// Keep existing POST handler for Twilio webhooks
export async function POST(request: Request) {
    console.log("In /status...")
  const data = await request.formData()
  const callStatus = data.get('CallStatus')
  const callSid = data.get('CallSid')



  // Here you would typically update your database with the call status
  console.log(`Call ${callSid} status: ${callStatus}`)

  return NextResponse.json({ success: true })
}

// Add GET handler for frontend polling
export async function GET(request: Request) {
    const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
    const pathParts = request.url.split('/')
    const callSid = pathParts[pathParts.length - 1]

    try {
        const call = await client.calls(callSid).fetch()
        return NextResponse.json({ status: call.status.toLowerCase() })
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch call status' }, { status: 500 })
    }
}
