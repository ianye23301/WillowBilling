from fastapi import FastAPI
from twilio.twiml.messaging_response import MessagingResponse
import uvicorn
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from webdriver_manager.chrome import ChromeDriverManager
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import Select
from selenium.webdriver.common.alert import Alert

from fastapi import Request
import threading
import os
import dotenv
import time
from selenium.webdriver.safari.service import Service as SafariService  # Add this import

dotenv.load_dotenv()

app = FastAPI()

otp_value = None
otp_event = threading.Event()



@app.post("/auth/twilio-webhook")
async def process_auth(request: Request):
    global otp_value
    form = await request.form()
    body = form["Body"]
    print(f"Received OTP: {body}")

    otp_value = body[-7:-1]
    # print("OTP_VALUE: ", otp_value)
    
    otp_event.set()  # Signal that the OTP has been received
    
    resp = MessagingResponse()
    resp.message("OTP received, thank you!")
    return str(resp)

@app.post("/prior-auth")
async def prior_auth(request: Request):
    global otp_value, otp_event
    chrome_options = Options()
    # chrome_options.add_argument("--headless")
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    chrome_options.add_argument("--window-size=1920,1080")
    service = Service(ChromeDriverManager().install())
    driver = webdriver.Chrome(service=service, options=chrome_options)

    # service = SafariService()
    # driver = webdriver.Safari(service=service)


    driver.get("https://secure.uhcprovider.com/#/paan")

    # # Wait for and click the sign in button
    # wait = WebDriverWait(driver, 10)
    # sign_in_btn = wait.until(EC.presence_of_element_located((By.ID, "signin-btn-wrapper")))
    # driver.execute_script("arguments[0].click();", sign_in_btn)

    wait = WebDriverWait(driver, 10)
    wait.until(EC.presence_of_element_located((By.ID, "username")))

    username = os.getenv("UHC_USERNAME")
    password = os.getenv("UHC_PASSWORD")

    username_input = driver.find_element(By.ID, "username")

    username_input.send_keys(username)
    login_button = driver.find_element(By.ID, "btnLogin")

    login_button.click()

    password_input = wait.until(EC.presence_of_element_located((By.ID, "login-pwd")))
    password_input.send_keys(password)

    login_button = wait.until(EC.element_to_be_clickable((By.ID, "btnLogin")))
    login_button.click()

    time.sleep(5)

    input_element = WebDriverWait(driver, 10).until(
        EC.element_to_be_clickable((By.CSS_SELECTOR, 'input[data-testid="prior-authorization-type-abyss-select-input-input"]'))
    )

    # Click the input element to open the dropdown
    input_element.click()

    # Type "Cardiology" into the input to filter options
    input_element.send_keys("Cardiology")

    time.sleep(100000)

    # time.sleep(10000)
    # # Wait for the options to load and select "Cardiology Value"
    option_to_select = WebDriverWait(driver, 10).until(
        EC.element_to_be_clickable((By.CSS_SELECTOR, '[data-testid="prior-authorization-type-abyss-select-input-option"] .abyss-select-input-option-content'))
    )
    option_to_select.click()

    # Wait for and select the Product Type dropdown
    product_input = WebDriverWait(driver, 10).until(
        EC.element_to_be_clickable((By.CSS_SELECTOR, 'input[data-testid="priorauth-product-type-select-abyss-select-input-input"]'))
    )

    # Click the input element to open the dropdown
    product_input.click()

    # Type "Commercial" into the input to filter options
    product_input.send_keys("Commercial")

    # Wait for the options to load and select "Commercial"
    product_option = WebDriverWait(driver, 10).until(
        EC.element_to_be_clickable((By.CSS_SELECTOR, '[data-testid="priorauth-product-type-select-abyss-select-input-option"] .abyss-select-input-option-content'))
    )
    product_option.click()

    # Wait for and click the Continue button
    continue_button = WebDriverWait(driver, 10).until(
        EC.element_to_be_clickable((By.CSS_SELECTOR, '[data-testid="continue-prior-auth-submission-abyss-button-root"]'))
    )
    continue_button.click()

    time.sleep(10)

    driver.get("https://ww2.radiologynotifications.com/united/screens/Healthplans.aspx")
    
    # Wait for and click the United Commercial image button
    united_commercial_btn = WebDriverWait(driver, 10).until(
        EC.element_to_be_clickable((By.ID, "ctl00_ContentPlaceHolder1_imgUnited"))
    )
    # Use JavaScript click as a more reliable method for image inputs
    driver.execute_script("arguments[0].click();", united_commercial_btn)

    try:
        # Switch to the alert
        alert = Alert(driver)

        # Dismiss the alert (you can also use alert.accept() if you want to click OK)
        alert.accept()
        print("Alert dismissed successfully.")
    except:
        print("No alert found or unable to dismiss.")

    # Wait for and fill in the phone number field
    phone_input = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "ctl00_ContentPlaceHolder1_Physician_txtPhone"))
    )
    phone_input.send_keys("9254160100")  

    # Wait for and fill in the fax number field 
    fax_input = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "ctl00_ContentPlaceHolder1_Physician_txtFax"))
    )
    fax_input.send_keys("9253972193")  

    # Wait for and fill in the requestor's name field
    requestor_name_input = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "ctl00_ContentPlaceHolder1_Physician_txtRequestorsName"))
    )
    requestor_name_input.send_keys("Steven Zhou")

    # Wait for and click the Confirm Physician button
    confirm_physician_btn = WebDriverWait(driver, 10).until(
        EC.element_to_be_clickable((By.ID, "ctl00_ContentPlaceHolder1_Physician_btnSelectPhysician"))
    )
    confirm_physician_btn.click()

    # fill out patient info
    patient_id = 209771403
    last_name = "Kaufman"
    dob = "01/10/2008"
 
    # Fill out patient information
    patient_id_input = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "ctl00_ContentPlaceHolder1_Patient_txtSearchPatientID"))
    )
    patient_id_input.send_keys(str(patient_id))

    last_name_input = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "ctl00_ContentPlaceHolder1_Patient_txtSearchLastname"))
    )
    last_name_input.send_keys(last_name)

    dob_input = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "ctl00_ContentPlaceHolder1_Patient_txtSearchDateOfBirth"))
    )
    dob_input.send_keys(dob)

    # Click the Find Patient button
    find_patient_btn = WebDriverWait(driver, 10).until(
        EC.element_to_be_clickable((By.ID, "ctl00_ContentPlaceHolder1_Patient_btnSearch"))
    )
    find_patient_btn.click()
    # time.sleep(100000)
    
    # fill out phone number

    # Wait for and click the Confirm Patient button
    confirm_patient_btn = WebDriverWait(driver, 10).until(
        EC.element_to_be_clickable((By.ID, "ctl00_ContentPlaceHolder1_Patient_btnSelectPatient"))
    )
    confirm_patient_btn.click()

    phn_number = "(916)849-8915"
    phn_input = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "txtPhone"))
    )
    phn_input.send_keys(phn_number)

    if phn_number:
        submit_btn = WebDriverWait(driver, 10).until(
            EC.element_to_be_clickable((By.ID, "btnSubmit"))
        )
        submit_btn.click()
    else:
        unknown_btn = WebDriverWait(driver, 10).until(
            EC.element_to_be_clickable((By.ID, "btnUnknown"))
        )
        unknown_btn.click()
    time.sleep(100000)
    return {"message": "success"}

    

if __name__ == "__main__":
    uvicorn.run("app:app", host='0.0.0.0', port=8000, reload=True)