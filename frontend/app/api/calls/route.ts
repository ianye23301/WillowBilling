import { NextResponse } from 'next/server'
import twilio from 'twilio'

export async function POST(request: Request) {
  try {
    const { patientData } = await request.json()
    const encodedPatientData = Buffer.from(patientData).toString('base64')
    console.log("Patient data is: ", patientData)
    console.log(" IN POST REQUEST. ")
    
    const accountSid = process.env.TWILIO_ACCOUNT_SID
    const authToken = process.env.TWILIO_AUTH_TOKEN
    const client = twilio(accountSid, authToken)

    const call = await client.calls.create({
    url: `https://willow-billing-prior-auth.fly.dev/incoming?encodedPatientData=${encodedPatientData}`,
      to: "+16505469291",
      // to: "+14122251447",
      from: "+14403368851",
    })

    // Allan's Number is: +16505469291

    console.log("CALL SID: ", call.sid)

    return NextResponse.json({ success: true, callSid: call.sid })
  } catch (error) {
    console.error('Failed to initiate call:', error)
    return NextResponse.json(
      { error: 'Failed to initiate call' },
      { status: 500 }
    )
  }
} 