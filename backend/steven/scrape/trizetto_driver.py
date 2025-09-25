from selenium import webdriver
from selenium.webdriver.chrome.options import Options
import http.cookiejar
from urllib.parse import urlparse
from auth_service import AuthService

class TrizettoDriver: 
    
    def __init__(self, options=None):
        if options is None:
            options = self.default_options()
        self.driver = webdriver.Chrome(options=options)
        

    
    @staticmethod
    def default_options():
        """ Default options for the Selenium Webdriver """
        options = Options()
        options.add_argument("user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36")
        options.add_argument("--headless")
        # options.add_argument("--no-first-run")
        # options.add_argument("--no-default-browser-check")
        # options.add_argument("--start-maximized")
        # options.add_argument("--disable-extensions")
        # options.add_argument("--disable-popup-blocking")
        # options.add_argument("--incognito")
        
        return options


    def _load_cookies(self, filename: str) -> None:
        """ Takes cookies, and applies them to the self driver. Note that this should be called with all cookies AFTER the auth step has been completed. """
        cookie_jar = http.cookiejar.MozillaCookieJar(filename)
        cookie_jar.load(ignore_discard=True, ignore_expires=True)
        for cookie in cookie_jar:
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
        self.driver.add_cookie(cookie_dict)

        