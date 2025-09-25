from fastapi import FastAPI, Request
from twilio.twiml.messaging_response import MessagingResponse
import uvicorn
from TrizettoDriver import TrizettoDriver
from AuthService import AuthService

app = FastAPI()

trizetto_driver = TrizettoDriver()
auth_service = AuthService()

@app.post("/auth/twilio-webhook")
async def process_auth(request: Request): 
    form = await request.form()
    body = form["Body"]
    print(f"Received OTP: {body}")
    
    await auth_service.store_otp(body)
   
    
    resp = MessagingResponse()
    resp.message("OTP received, thank you!")
    return str(resp)

@app.post("/login")
async def login():
    try:
        print("Initializing login...")
        await auth_service.login()
        print("Finished login....")
        return {"status": "success", "message": "Login completed"}
    except Exception as e:
        return {"status": "error", "message": str(e)}

if __name__ == "__main__":
    uvicorn.run("app:app", host='0.0.0.0', port=8000, reload=True)