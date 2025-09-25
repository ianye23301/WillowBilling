import { NextResponse } from 'next/server'
import twilio from 'twilio'

// const accountSid = process.env.TWILIO_ACCOUNT_SID
// const authToken = process.env.TWILIO_AUTH_TOKEN
// const twilioNumber = process.env.TWILIO_PHONE_NUMBER
const accountSid = "***REMOVED***"
const authToken = "***REMOVED***"
const twilioNumber = "+14403368851"

const client = twilio(accountSid, authToken)

export async function POST(request: Request) {
  try {
    const { phoneNumber, message, patientName } = await request.json()

    // Create a TwiML response
    const twiml = new twilio.twiml.VoiceResponse()
    twiml.say(
      { voice: 'alice' },
      `Hello, this is a reminder call for ${patientName}. ${message}. You are a `
    )

    // Make the call
    const call = await client.calls.create({
      twiml: twiml.toString(),
      to: phoneNumber,
      from: twilioNumber,
      statusCallback: '/api/twilio/status', // Endpoint to receive call status updates
      statusCallbackEvent: ['completed', 'failed'],
      statusCallbackMethod: 'POST'
    })

    return NextResponse.json({ success: true, callSid: call.sid })
  } catch (error) {
    console.error('Twilio call error:', error)
    return NextResponse.json(
      { error: 'Failed to initiate call' },
      { status: 500 }
    )
  }
}
