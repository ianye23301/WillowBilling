import requests
import re

# Constants
BASE_URL = "https://mytools.gatewayedi.com"
USERNAME = "AllHOTV"
PASSWORD = "Allanianstevenlawrence1!"

# Create a session to maintain cookies
session = requests.Session()

def login():
    login_url = f"{BASE_URL}/LogOn?ReturnUrl=%2fMFAuthentication"
    data = {
        "Username": USERNAME,
        "Password": PASSWORD
    }
    response = session.post(login_url, data=data)
    
    if "Object moved" in response.text:
        print("Login successful")
        return True
    else:
        print("Login failed")
        return False

def generate_otp():
    otp_url = f"{BASE_URL}/MFAuthentication/GenerateMobileOTP"
    response = session.get(otp_url)
    print("OTP generation initiated")

def verify_auth_code(auth_code):
    verify_url = f"{BASE_URL}/MFAuthentication/VerifyAuthCode"
    data = {
        "AuthorizationCode": auth_code
    }
    response = session.post(verify_url, data=data)
    
    if response.status_code == 200:
        print("Authorization code verified successfully")
        return True
    else:
        print("Authorization code verification failed")
        return False

def main():
    if login():
        # Navigate to MFAuthentication page
        session.get(f"{BASE_URL}/MFAuthentication")
        
        generate_otp()

        auth_code = input("Enter the OTP you received: ")
        
        if verify_auth_code(auth_code):
            print("Authentication process completed successfully")
            
            response = session.get(f"{BASE_URL}/default.aspx")
            print(f"Current URL: {response.url}")
            print(f"Page title: {re.search('<title>(.*?)</title>', response.text).group(1)}")
            print(f"First 500 characters of the page source:\n{response.text[:500]}")
        else:
            print("Authentication process failed")
    else:
        print("Could not proceed due to login failure")

if __name__ == "__main__":
    main()