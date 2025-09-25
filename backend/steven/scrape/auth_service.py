import requests
import re
from asyncio import Queue
import asyncio
import time
import http.cookiejar
from selenium import webdriver
from selenium.webdriver.remote.webdriver import WebDriver


BASE_URL = "https://mytools.gatewayedi.com"
USERNAME = "AllHOTV"
PASSWORD = "Allanianstevenlawrence1!"

class AuthService: 
    """
    This class is encapsulated within TrizettoDriver. There should not be any interaction between the user and AuthService outside of debugging. ONLY THE otp_queue should have interactions (with the Twilio endpoint)
    """
    
    def __init__(self):
        self.session = requests.Session()
        self.otp_queue = asyncio.Queue()
    
    def check_status(self) -> bool:
        """
        Returns true if Selenium instance is currently logged in. False if not.
        """
        pass
    
    async def login(self) -> None:
        """
        Automatically logs Selenium instance into the Trizetto web-portal and stores cookies as necessary. Raises an Error, if the process fails at all.
        """
        try: 
            if self._user_pass():
                
                # First, clear the queue.
                while not self.otp_queue.empty():
                    await self.otp_queue.get()
                
                self._generate_otp()
                auth_code = await self._wait_for_otp()
                self._verify_auth_code(auth_code)

        except Exception as e:
            raise Exception(f"Login failed: {str(e)}")
        
    # This function should be utilized by the app whenever injecting the OTP into AuthService class.
    async def store_otp(self, otp: str):
        await self.otp_queue.put(otp)
    
    async def _get_otp(self):
        return await self.otp_queue.get()
        
    def _user_pass(self) -> bool:
        """ Logs the user in through the username / password portal. """
        login_url = f"{BASE_URL}/LogOn"
        
        payload = {
            "Username": USERNAME,
            "Password": PASSWORD
        }
        
        response = self.session.post(login_url, data=payload)
        
        if "Object moved" in response.text:
            print("Login successful")
            return True
        
        elif "Verify Your Identity:" in response.text:
            print("Login successful (skipped to identity verification)")
            return True
        
        elif "validation-summary-errors" in response.text:
            error_message = re.search(r'<div class="validation-summary-errors".*?><ul><li>(.*?)</li>', response.text)
            if error_message:
                raise Exception(f"Login failed: {error_message.group(1)}")
            else:
                raise Exception("Login failed: Unknown error")
        else:
            raise Exception("Login failed. Unexpected reponse is: ", response.text)

    def _generate_otp(self) -> None:
        """
        Access the necessary Trizetto POST endpoint.
        """
        otp_url = f"{BASE_URL}/MFAuthentication/GenerateMobileOTP"
        _ = self.session.get(otp_url)
        print("OTP generation initiated...")
        
    def _verify_auth_code(self, auth_code):
        """
        Verifies an auth code, and saves the current session cookies into a readable .txt file. Matches the regex from the auth_code / message provided from Twilio.
        """
        verify_url = f"{BASE_URL}/MFAuthentication/VerifyAuthCode"
        print("Auth_code is: ", auth_code)
        security_code_match = re.search(r'security code is (\d+)', auth_code)
        if security_code_match:
            security_code = security_code_match.group(1)
        else:
            raise ValueError("Security code not found in the provided message")

        data = {
            "AuthorizationCode": security_code
        }
        response = self.session.post(verify_url, data=data)
        
        if response.status_code == 200:
            print("Authorization code verified successfully")
            
            # Save cookies to a file
            with open('session_cookies.txt', 'w') as f:
                for cookie in self.session.cookies:
                    f.write(f"{cookie.name}={cookie.value}\n")
            print("Session cookies saved to session_cookies.txt")
        else:
            print("Authorization code verification failed")
            return False

    async def _wait_for_otp(self, timeout=60):
        try:
            return await asyncio.wait_for(self.otp_queue.get(), timeout=timeout)
        except asyncio.TimeoutError:
            raise Exception("OTP wait timeout")

