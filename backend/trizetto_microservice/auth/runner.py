"""
curl -X POST -c cookies.txt -b cookies.txt 'https://mytools.gatewayedi.com/LogOn?ReturnUrl=%2fMFAuthentication' -d 'Username=AllHOTV&Password=Allanianstevenlawrence1!'

    Success is <html><head><title>Object moved</title></head><body>
    <h2>Object moved to <a href="/MFAuthentication/">here</a>.</h2>
    </body></html>

                <div class="validation-summary-errors" data-valmsg-summary="true"><ul><li>Username and password belong to account that is currently locked. Please try accessing again in 30 minutes.</li>

    Failure is HTML


curl -c cookies.txt -b cookies.txt "https://mytools.gatewayedi.com/MFAuthentication"


curl -c cookies.txt -b cookies.txt "https://mytools.gatewayedi.com/MFAuthentication/GenerateMobileOTP"


curl -c cookies.txt -b cookies.txt "https://mytools.gatewayedi.com/MFAuthentication/VerifyAuthCode"


curl -X POST -c cookies.txt -b cookies.txt "https://mytools.gatewayedi.com/MFAuthentication/VerifyAuthCode" -d "AuthorizationCode=123456"

"""

from selenium import webdriver
from selenium.webdriver.chrome.options import Options
import http.cookiejar
from urllib.parse import urlparse

def load_cookies_from_file(filename):
    cookie_jar = http.cookiejar.MozillaCookieJar(filename)
    cookie_jar.load(ignore_discard=True, ignore_expires=True)
    return cookie_jar

def create_driver_with_cookies():
    options = Options()
    options.add_argument("user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36")
    # options.add_argument("--no-first-run")
    # options.add_argument("--no-default-browser-check")
    # options.add_argument("--start-maximized")
    # options.add_argument("--disable-extensions")
    # options.add_argument("--disable-popup-blocking")
    # options.add_argument("--incognito")
    
    driver = webdriver.Chrome(options=options)
    
    # Load cookies from file
    cookies = load_cookies_from_file("cookies.txt")
    
    # Set cookies in the driver
    driver.get("https://mytools.gatewayedi.com")

    for cookie in cookies:
        cookie_dict = {
            'name': cookie.name,
            'value': cookie.value,
            'domain': cookie.domain if cookie.domain_specified else None,
            'path': cookie.path,
            'secure': cookie.secure,
            'httpOnly': cookie.has_nonstandard_attr('HttpOnly'),
            'expiry': cookie.expires if cookie.expires else None
        }
        # Remove None values
        cookie_dict = {k: v for k, v in cookie_dict.items() if v is not None}
        driver.add_cookie(cookie_dict)
    
    return driver

def main():
    driver = create_driver_with_cookies()
    
    # Navigate to the desired page
    driver.get("https://mytools.gatewayedi.com/default.aspx")
    
    # Print the current URL to check if a redirect occurred
    print(f"Current URL: {driver.current_url}")
    
    # Print the page title
    print(f"Page title: {driver.title}")
    
    # Optionally, you can print part of the page source to debug
    print(driver.page_source[:500])  # Print first 500 characters of the page source
    # Sleep for a short duration to allow the page to load
    import time
    time.sleep(5)  # Sleep for 5 seconds
    
    # Don't forget to close the driver when done
    driver.quit()

if __name__ == "__main__":
    main()