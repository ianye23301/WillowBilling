"""
To edit the callback URL for Twilio messages: https://console.twilio.com/us1/develop/phone-numbers/manage/incoming/PNabccbf024f55bdda410c3c8bf234833e/configure

Make sure to port this using ngrok. If not, change the callback URL above ^: ngrok http --url=pup-lenient-poorly.ngrok-free.app 8000
"""

from fastapi import FastAPI, Form, Request
from twilio.twiml.messaging_response import MessagingResponse
import uvicorn
app = FastAPI()
    

@app.post("/auth-code")
async def process_auth(request: Request):
    form_data = await request.form()
    # print("Message received:", form_data)
    print("Message is: ",form_data["Body"])
    resp = MessagingResponse()
    resp.message("We received your message.")
    return str(resp)
        
if __name__=="__main__":
    uvicorn.run("app:app",host='0.0.0.0', port=8000, reload=True, workers=1)
