from fastapi import FastAPI, Request
from twilio.twiml.messaging_response import MessagingResponse
import uvicorn
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.support.ui import Select
from selenium.webdriver.chrome.options import Options
from webdriver_manager.chrome import ChromeDriverManager
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import time
import asyncio
from selenium.webdriver.support.ui import Select
# Import csv module
import csv
from supabase import create_client, Client
import os
import json
from bs4 import BeautifulSoup
import datetime
from selenium.webdriver.common.action_chains import ActionChains
from decimal import Decimal
from selenium.webdriver.common.keys import Keys
from selenium.common.exceptions import NoSuchElementException, TimeoutException, WebDriverException
import logging
from test import getJSON

app = FastAPI()

USERNAME = "willows24"
PASSWORD = "Allanian@1"

otp_event = asyncio.Event()
otp_value = None


@app.post("/test-webhook")
async def test_webhook():
    print("Webhook received")
    return {"status": "success"}

@app.post("/auth/twilio-webhook")
async def process_auth(request: Request):
    global otp_value
    form = await request.form()
    body = form["Body"]
    print(f"Received OTP message: {body}")

    # Extract the first 6-digit number from the message
    import re
    otp_match = re.search(r'\b\d{6}\b', body)
    if otp_match:
        otp_value = otp_match.group(0)
        print("Extracted OTP_VALUE: ", otp_value)
    else:
        otp_value = None
        print("No OTP found in the message")
    
    if otp_value:
        otp_event.set()  # Signal that the OTP has been received
    
    resp = MessagingResponse()
    resp.message("OTP received, thank you!")
    return str(resp)



def accept_cookies(driver):
    try:
        # Wait for the cookie consent button to be visible (adjust the selector accordingly)
        cookie_button = WebDriverWait(driver, 10).until(
            EC.element_to_be_clickable((By.ID, "onetrust-accept-btn-handler"))  # Example for an 'Accept All' button
        )
        cookie_button.click()  # Click the button to accept cookies
        print("Cookies accepted")
        
    except Exception as e:
        print(f"Could not find or click cookie consent button: {str(e)}")


# This function uses the Aetna clear claim tool. 
# Ensure cpt_codes is an array of dictionaries with the following format: {code: "", modifiers: ["26", "52"]"}
async def use_tool_1(driver, cpt_codes):
    window_handles = driver.window_handles
    driver.switch_to.window(window_handles[-1])
    time.sleep(2)
    print(f"Page title: {driver.title}")
    dob_text = "02/12/2005"
    dob = WebDriverWait(driver, 20).until (
        EC.presence_of_element_located((By.XPATH, '//span[@id="MemberDob"]//input'))
    )
    dob.send_keys(dob_text)

    lines = driver.find_elements(By.CSS_SELECTOR, 'div[ng-repeat="line in claim.lines"]')
    line_number = len(lines)

    while line_number < len(cpt_codes):
        expand = driver.find_element(By.CSS_SELECTOR, 'a[data-ng-click="addMoreProcs()"]')
        expand.click()
        time.sleep(2)
        lines = driver.find_elements(By.CSS_SELECTOR, 'div[ng-repeat="line in claim.lines"]')
        line_number = len(lines)


    for i in range(len(cpt_codes)):
        index = str(i+1)
        current_code = cpt_codes[i]["code"]
        current_quantity = "1"
        current_dos = "10/14/2024"
        current_pos = "11"
        current_billed_amount = "100"

        code_entry = driver.find_element(By.XPATH, f'//div[@id="ProcCode{index}"]//input')
        for k in range(len(cpt_codes[i]["modifiers"])):
            modifier_index = str(k+1)
            current_modifier = cpt_codes[i]["modifiers"][k]
            modifier_entry = driver.find_element(By.XPATH, f'//div[@id="ProcMod{modifier_index}{index}"]//input')
            modifier_entry.send_keys(current_modifier)

        quantity_entry = driver.find_element(By.XPATH, f'//div[@id="Quantity{index}"]//input')
        place_of_service_entry = driver.find_element(By.ID, f'PlaceOfService{index}')
        select = Select(place_of_service_entry)
        dosFrom_entry = driver.find_element(By.XPATH, f'//div[@id="DosFrom{index}"]//input')
        dosTo_entry = driver.find_element(By.XPATH, f'//div[@id="DosTo{index}"]//input')
        billed_entry =  driver.find_element(By.XPATH, f'//div[@id="BilledAmount{index}"]//input')
        
        code_entry.send_keys(current_code)
        quantity_entry.send_keys(current_quantity)
        dosFrom_entry.send_keys(current_dos)
        dosTo_entry.send_keys(current_dos)
        select.select_by_value(current_pos)
        billed_entry.send_keys(current_billed_amount)

        time.sleep(1)
    
    button = driver.find_element(By.CSS_SELECTOR, 'button[ng-click="submit()"]')
    button.click()

    time.sleep(5)
    procedure_data = []

    # Locate all the result lines (ngRepeat blocks)
    result_lines = driver.find_elements(By.XPATH, '//div[@data-c3-resultsline="resultline"]')

    # Loop through each result line to extract required information
    for line in result_lines:
        # Extract the procedure code
        proc_code_element = line.find_element(By.XPATH, './/div[@id[contains(.,"ProcCode")]]/span')
        procedure_code = proc_code_element.text.strip()

        # Extract the pay percentage if it exists, otherwise default to None
        try:
            pay_percent_element = line.find_element(By.XPATH, './/div[@id[contains(.,"PayPercent")]]/span')
            pay_percent = pay_percent_element.text.strip()
        except:
            pay_percent = None

        # Extract the recommendation (link text)
        recommendation_element = line.find_element(By.XPATH, './/div[@id[contains(.,"Recommendation")]]/a')
        recommendation = recommendation_element.text.strip()

        # Store extracted information into a dictionary
        procedure_dict = {
            'procedure_code': procedure_code,
            'pay_percent': pay_percent,
            'recommendation': recommendation
        }

        # Append to the list
        procedure_data.append(procedure_dict)

    return procedure_data

async def get_tool_1(driver):
    # Wait for the "Tool 1" button to be present
    time.sleep(2)
    accept_cookies(driver)
    time.sleep(2)
    iframe = WebDriverWait(driver, 20).until(
        EC.presence_of_element_located((By.NAME, "newBody"))
    )
    driver.switch_to.frame(iframe)
    accept_cookies(driver)

    # Scroll to the button using JavaScript
    tool_1_button = WebDriverWait(driver, 20).until(
        EC.presence_of_element_located((By.XPATH, "//button[contains(@class, 'btn-primary') and contains(text(), 'Tool 1: Code Editing, Clinical, & Payment Policy Lookup Tool')]"))
    )
    tool_1_button.click()
    time.sleep(2)
    continue_button = WebDriverWait(driver, 20).until(
        EC.presence_of_element_located((By.XPATH, "//button[contains(@class, 'btn-primary') and contains(text(), 'Continue')]"))
    )
    continue_button.click()

    providerID = WebDriverWait(driver, 20).until(
        EC.presence_of_element_located((By.NAME, "providerIdManual"))
    )
    providerID.send_keys("7735276")
    time.sleep(2)

    continue_button = WebDriverWait(driver, 20).until(
        EC.presence_of_element_located((By.XPATH, "//button[contains(@class, 'btn-primary') and contains(text(), 'Continue')]"))
    )
    continue_button.click()
    time.sleep(6)
    final_continue_button = WebDriverWait(driver, 20).until(
        EC.presence_of_element_located((By.NAME, "Tool1"))
    )

    final_continue_button.click()
    driver.switch_to.default_content()
    return


def getRidOfPopup(driver):
    try:
        button = driver.find_element_by_xpath("//button[text()='Got it!']")
        button.click()
    except:
        return

async def findEligibility(driver, payerID, providerNPI, insuredID, patientDOB):
    try:
        time.sleep(2)
            # Locate iframe and switch to it
        iframe = WebDriverWait(driver, 30).until(
                EC.presence_of_element_located((By.ID, "newBodyFrame"))
            )
        getRidOfPopup(driver)
        driver.switch_to.frame(iframe)
        print("Switched to iframe successfully.")
            
        dropdown = WebDriverWait(driver, 30).until(
                EC.element_to_be_clickable((By.ID, "payerId-field"))
            )
        
        dropdown.click()
        time.sleep(2)
        aetna_option = WebDriverWait(driver, 20).until(
            EC.element_to_be_clickable((By.XPATH, "//div[text()='AETNA (COMMERCIAL & MEDICARE)']"))
        )
        anthem_option = WebDriverWait(driver, 20).until(
            EC.element_to_be_clickable((By.XPATH, "//div[text()='ANTHEM - CA']"))
        )
        time.sleep(10)
        print("We got here")

        if payerID == "47198":
            anthem_option.click()
        else: 
            aetna_option.click()
        print("We got here")
        time.sleep(2)

        providerNPIBox = WebDriverWait(driver, 30).until(
                EC.presence_of_element_located((By.NAME, "providerNpi"))
            )
        driver.execute_script("arguments[0].scrollIntoView(true);", providerNPIBox)
        providerNPIBox.send_keys(providerNPI)
        memberIDBox = WebDriverWait(driver, 30).until(
                EC.presence_of_element_located((By.NAME, "memberId"))
            )
        driver.execute_script("arguments[0].scrollIntoView(true);", memberIDBox)
        memberIDBox.send_keys(insuredID)
        patientDOBBox = WebDriverWait(driver, 30).until(
                EC.presence_of_element_located((By.NAME, "patientBirthDatefield-picker"))
            )
        driver.execute_script("arguments[0].scrollIntoView(true);", patientDOBBox)
        patientDOBBox.send_keys(patientDOB)
        button = WebDriverWait(driver, 20).until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, "button.m-2.btn.btn-primary[type='submit']"))
        )
        if payerID == "60054":
            try:
    # Locate the specific h2 with the text "Service Information"
                serviceType = WebDriverWait(driver, 10).until(
                    EC.presence_of_element_located((By.ID, "serviceType"))
                )
                driver.execute_script("arguments[0].scrollIntoView(true);", serviceType)

                serviceType.click()
                service_type_96 = WebDriverWait(driver, 10).until(
                    EC.element_to_be_clickable((By.XPATH, "//div[text()='Professional (Physician) - 96']"))
                )
                service_type_96.click()                
            except Exception as e:
                print("An error occurred:", e)
        time.sleep(2)
        driver.execute_script("arguments[0].scrollIntoView(true);", button)
        button.click()
        time.sleep(2)
        driver.refresh()
        
    except TimeoutException:
        return {logging.error("Timeout while waiting for iframe or dropdown to load.")}
    except NoSuchElementException:
        return {logging.error("Element not found. Check if the selector or iframe is correct.")}
    except WebDriverException as e:
        return {logging.error(f"WebDriverException occurred: {e}")}
    except Exception as e:
        return {logging.error(f"An unexpected error occurred: {e}")}

# Wait for the input container to appear
    # input_box = WebDriverWait(driver, 20).until(
    #     EC.visibility_of_element_located((By.CSS_SELECTOR, ".av__input-container input"))
    # )
    # if payerID == "47198":
    #     input_box.send_keys("AETNA (COMMERCIAL & MEDICARE)")
    # else: 
    #     input_box.send_keys("AETNA (COMMERCIAL & MEDICARE)")
    # input_box.send_keys(Keys.RETURN)


@app.post("/scrape_eligibility")
async def checkEligibility():
    claims = getJSON()
    chrome_options = Options()
    service = Service(ChromeDriverManager().install())
    driver = webdriver.Chrome(service=service, options=chrome_options)
    await login_whead(driver)
    time.sleep(2)
    driver.get("https://apps.availity.com/public/apps/home/#!/loadApp?appUrl=%2Fweb%2Fpre-claim%2Feligibility-benefits-ui%2F")
    accept_cookies(driver)

    for claim in claims:
        print("New Claim")
        patient_dob = claim.demographicInfo.patientDOB
        rendering_npi = claim.providerInfo.renderingNPI
        payer_id = claim.payerInfo.payerId
        if payer_id not in ["60054", "47198"]:
            print("Skipping Claim")
            continue
        # Check if insuredId is blank; if so, use patientId
        insured_id = claim.demographicInfo.insuredId or claim.demographicInfo.patientId
        print("Going ahead with claim...")
        await findEligibility(driver, payerID=payer_id, providerNPI=rendering_npi, insuredID=insured_id, patientDOB=patient_dob)
    time.sleep(2)
    return



@app.post("/scrape_aetna")
async def scrape_aetna():
    chrome_options = Options()
    # chrome_options.add_argument("--headless")  # Run in headless mode (optional)

    service = Service(ChromeDriverManager().install())
    driver = webdriver.Chrome(service=service, options=chrome_options)
    await login_whead(driver)
    time.sleep(2)
    await get_tool_1(driver)
    cpt_codes = [
        {"code": "99215", "modifiers": ["25"]},
        {"code": "93000", "modifiers": ["59"]},
        {"code": "93306", "modifiers": []}
    ]
    data = await use_tool_1(driver=driver, cpt_codes=cpt_codes)
    print(data)
    time.sleep(20)
    
    driver.quit()


async def login_whead(driver):
    global otp_value
    
    try:
        url = "https://apps.availity.com/web/onboarding/availity-fr-ui/#/login"
        driver.get(url)
        print(f"Page title: {driver.title}")

        username_field = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.NAME, "userId"))
        )
        password_field = driver.find_element(By.ID, "password-field")

        username_field.send_keys(USERNAME)
        password_field.send_keys(PASSWORD)
        print("Information entered into login fields")

        login_button = WebDriverWait(driver, 10).until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, "button[type='submit']"))
        )
        login_button.click()
        print("Login button clicked")

        radio_button = WebDriverWait(driver, 10).until(
            EC.element_to_be_clickable((By.ID, "elect-Text me at (***) ***-8851-0-radio"))
        )
        driver.execute_script("arguments[0].scrollIntoView(true);", radio_button)
        time.sleep(2)
        driver.execute_script("arguments[0].click();", radio_button)
        print("MFA text button clicked")
        time.sleep(3)

        continue_button = WebDriverWait(driver, 10).until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, "button[type='submit']"))
        )
        continue_button.click()

        # # Wait for the OTP to be received (max 60 seconds)
        try:
            await asyncio.wait_for(otp_event.wait(), timeout=60)
            otp = otp_value
            print("OTP received: ", otp)

            # Wait for the AuthCode input field to be present
            auth_code_field = WebDriverWait(driver, 10).until(
                EC.presence_of_element_located((By.ID, "code"))
            )
            auth_code_field.send_keys(otp)
            time.sleep(2)

            # reset the otp code
            otp = None

        #     # Wait for the verify button to be clickable
            verify_button = WebDriverWait(driver, 10).until(
                EC.element_to_be_clickable((By.CSS_SELECTOR, "button[type='submit']"))
            )
            verify_button.click()
            print("OTP entered and verify button clicked")
            print("Logged in successfully")
            time.sleep(2)

            confirm_button = WebDriverWait(driver, 10).until(
                EC.element_to_be_clickable((By.CSS_SELECTOR, "button[type='button']"))
            )
            confirm_button.click()
            time.sleep(1)

        #     # time.sleep(100000000)   
        #     return {"status": "success", "message": "Logged in and navigated to Claim Status page"}
        except asyncio.TimeoutError:
            return {"status": "error", "message": "Timeout waiting for OTP"}

    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        return
        



if __name__ == "__main__":
    uvicorn.run("app:app", host='0.0.0.0', port=8000, reload=True)