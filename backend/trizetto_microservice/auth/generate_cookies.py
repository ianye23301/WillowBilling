import requests 
import re
from queue import Queue
import time

BASE_URL = "https://mytools.gatewayedi.com"
USERNAME = "AllHOTV"
PASSWORD = "Allanianstevenlawrence1!"

session = requests.Session()
otp_queue = Queue()

def login():
    login_url = f"{BASE_URL}/LogOn"
    
    payload = {
        "Username": USERNAME,
        "Password": PASSWORD
    }
    
    response = session.post(login_url, data=payload)
    
    if "Object moved" in response.text:
        print("Login successful")
        return True
    
    elif "Verify Your Identity:" in response.text:
        print("Login successful (skipped to identity verification)")
        return True
    elif "validation-summary-errors" in response.text:
        error_message = re.search(r'<div class="validation-summary-errors".*?><ul><li>(.*?)</li>', response.text)
        if error_message:
            print(f"Login failed: {error_message.group(1)}")
        else:
            print("Login failed: Unknown error")
    else:
        print("Login failed. Unexpected reponse is: ", response.text)
    return False

def generate_otp():
    otp_url = f"{BASE_URL}/MFAuthentication/GenerateMobileOTP"
    _ = session.get(otp_url)
    print("OTP generation initiated...")
    
    
def verify_auth_code(auth_code):
    verify_url = f"{BASE_URL}/MFAuthentication/VerifyAuthCode"
    data = {
        "AuthorizationCode": auth_code
    }
    response = session.post(verify_url, data=data)
    
    if response.status_code == 200:
        print("Authorization code verified successfully")
        
        # Save cookies to a file
        with open('session_cookies.txt', 'w') as f:
            for cookie in session.cookies:
                f.write(f"{cookie.name}={cookie.value}\n")
        print("Session cookies saved to session_cookies.txt")
    else:
        print("Authorization code verification failed")
        return False


def wait_for_otp():
    print("Waiting for OTP...")
    while True:
        if not otp_queue.empty():
            return otp_queue.get()
        time.sleep(1)


if __name__ == "__main__":
    if login():
        generate_otp()
        auth_code = wait_for_otp()
        verify_auth_code(auth_code)