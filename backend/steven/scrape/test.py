from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from webdriver_manager.chrome import ChromeDriverManager
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import time
from selenium.webdriver.common.action_chains import ActionChains
from selenium.common.exceptions import TimeoutException, ElementClickInterceptedException

BASE_URL = "https://mytools.gatewayedi.com"
USERNAME = "AllHOTV"
PASSWORD = "Allanianstevenlawrence1!"

def open_trizetto_login():
    # Set up Chrome options
    chrome_options = Options()
    # chrome_options.add_argument("--headless")  # Run in headless mode (optional)

    # Set up the Chrome driver
    service = Service(ChromeDriverManager().install())
    driver = webdriver.Chrome(service=service, options=chrome_options)

    # Navigate to the TriZetto login page
    url = "https://mytools.gatewayedi.com/LogOn"
    driver.get(url)

    # Print the title of the page to confirm it loaded
    print(f"Page title: {driver.title}")

    # Wait for the username field to be present
    username_field = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "UserName"))
    )

    # Find the password field
    password_field = driver.find_element(By.ID, "Password")

    # Input dummy information
    username_field.send_keys(USERNAME)
    password_field.send_keys(PASSWORD)

    print("Dummy information entered into login fields")

    # Find and click the login button
    login_button = WebDriverWait(driver, 10).until(
        EC.element_to_be_clickable((By.ID, "login-button"))
    )
    login_button.click()

    print("Login button clicked")

    # Wait for the MFA text button to be visible and clickable
    try:
        mfa_text_button = WebDriverWait(driver, 20).until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, "button.mfa-generate-otp#mfa-text-btn"))
        )
    except TimeoutException:
        print("MFA text button not clickable after 20 seconds")
        driver.save_screenshot("mfa_button_not_clickable.png")
        driver.quit()
        return

    # Try to click the MFA text button
    try:
        # Scroll the button into view
        driver.execute_script("arguments[0].scrollIntoView(true);", mfa_text_button)
        
        # Wait for any animations to complete
        time.sleep(2)
        
        # Try to click using JavaScript
        driver.execute_script("arguments[0].click();", mfa_text_button)
    except ElementClickInterceptedException:
        # If JavaScript click fails, try Actions
        ActionChains(driver).move_to_element(mfa_text_button).click().perform()

    print("MFA text button clicked")
    
    # Add a longer delay to allow for any page updates
    time.sleep(5)
    
    # Keep the browser open
    input("Press Enter to close the browser...")
    driver.quit()

if __name__ == "__main__":
    open_trizetto_login()
