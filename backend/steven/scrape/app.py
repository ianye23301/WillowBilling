from fastapi import FastAPI, Request
from twilio.twiml.messaging_response import MessagingResponse
import uvicorn
from trizetto_driver import TrizettoDriver
from auth_service import AuthService
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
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
from decimal import Decimal

app = FastAPI()
trizetto_driver = TrizettoDriver()
auth_service = AuthService()

BASE_URL = "https://mytools.gatewayedi.com"
USERNAME = "AllHOTV"
PASSWORD = "Allanianstevenlawrence1!"

# Global variables for OTP handling
otp_event = asyncio.Event()
otp_value = None

# Supabase initialization
supabase_url = "https://okqwyrhqmgeezvexlohm.supabase.co"
supabase_key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9rcXd5cmhxbWdlZXp2ZXhsb2htIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjQ0MDQ4MzcsImV4cCI6MjAzOTk4MDgzN30.u5DL-fYIvJMU42j5Iny_GdTH8znYM2UCddjyfKrLYJ8"
supabase: Client = create_client(supabase_url, supabase_key)

@app.post("/auth/twilio-webhook")
async def process_auth(request: Request):
    global otp_value
    form = await request.form()
    body = form["Body"]
    print(f"Received OTP: {body}")

    otp_value = body[-7:-1]
    print("OTP_VALUE: ", otp_value)
    
    otp_event.set()  # Signal that the OTP has been received
    
    resp = MessagingResponse()
    resp.message("OTP received, thank you!")
    return str(resp)


@app.post("/login-whead")
async def login_whead():
    global otp_value
    chrome_options = Options()
    # chrome_options.add_argument("--headless")  # Run in headless mode (optional)

    service = Service(ChromeDriverManager().install())
    driver = webdriver.Chrome(service=service, options=chrome_options)

    try:
        url = "https://mytools.gatewayedi.com/LogOn"
        driver.get(url)
        print(f"Page title: {driver.title}")

        username_field = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, "UserName"))
        )
        password_field = driver.find_element(By.ID, "Password")

        username_field.send_keys(USERNAME)
        password_field.send_keys(PASSWORD)
        print("Information entered into login fields")

        login_button = WebDriverWait(driver, 10).until(
            EC.element_to_be_clickable((By.ID, "login-button"))
        )
        login_button.click()
        print("Login button clicked")

        mfa_text_button = WebDriverWait(driver, 20).until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, "button.mfa-generate-otp#mfa-text-btn"))
        )
        driver.execute_script("arguments[0].scrollIntoView(true);", mfa_text_button)
        time.sleep(2)
        driver.execute_script("arguments[0].click();", mfa_text_button)
        print("MFA text button clicked")

        # Wait for the OTP to be received (max 60 seconds)
        try:
            await asyncio.wait_for(otp_event.wait(), timeout=60)
            otp = otp_value
            print("OTP received: ", otp)

            # Wait for the AuthCode input field to be present
            auth_code_field = WebDriverWait(driver, 10).until(
                EC.presence_of_element_located((By.ID, "AuthCode"))
            )
            auth_code_field.send_keys(otp)

            # reset the otp code
            otp = None

            # Wait for the verify button to be clickable
            verify_button = WebDriverWait(driver, 10).until(
                EC.element_to_be_clickable((By.ID, "btnVerify"))
            )
            verify_button.click()
            print("OTP entered and verify button clicked")

            # Wait for the page to load after verification
            # You might need to adjust this depending on what element appears on the next page
            WebDriverWait(driver, 20).until(
                EC.presence_of_element_located((By.ID, "tab_daily"))
            )
             
            print("Logged in successfully")

            # Navigate to the specified URL after logging in
            driver.get("https://mytools.gatewayedi.com/ManageClaims/ClaimStatus.aspx")
            time.sleep(100000000)
            # time.sleep(100000000)   
            return {"status": "success", "message": "Logged in and navigated to Claim Status page"}
        except asyncio.TimeoutError:
            return {"status": "error", "message": "Timeout waiting for OTP"}

    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        driver.quit()
        
@app.post("/login")
async def login():
    try:
        print("Initializing login...")
        await auth_service.login()
        print("Finished login....")
        return {"status": "success", "message": "Login completed"}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@app.post("/trizetto-scrape-ids")
async def open_trizetto_login():
    global otp_value
    chrome_options = Options()
    # chrome_options.add_argument("--headless")  # Run in headless mode (optional)

    service = Service(ChromeDriverManager().install())
    driver = webdriver.Chrome(service=service, options=chrome_options)

    try:
        url = "https://mytools.gatewayedi.com/LogOn"
        driver.get(url)
        print(f"Page title: {driver.title}")

        username_field = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, "UserName"))
        )
        password_field = driver.find_element(By.ID, "Password")

        username_field.send_keys(USERNAME)
        password_field.send_keys(PASSWORD)
        print("Information entered into login fields")

        login_button = WebDriverWait(driver, 10).until(
            EC.element_to_be_clickable((By.ID, "login-button"))
        )
        login_button.click()
        print("Login button clicked")

        mfa_text_button = WebDriverWait(driver, 20).until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, "button.mfa-generate-otp#mfa-text-btn"))
        )
        driver.execute_script("arguments[0].scrollIntoView(true);", mfa_text_button)
        time.sleep(2)
        driver.execute_script("arguments[0].click();", mfa_text_button)
        print("MFA text button clicked")

        # Wait for the OTP to be received (max 60 seconds)
        try:
            await asyncio.wait_for(otp_event.wait(), timeout=60)
            otp = otp_value
            print("OTP received: ", otp)

            # Wait for the AuthCode input field to be present
            auth_code_field = WebDriverWait(driver, 10).until(
                EC.presence_of_element_located((By.ID, "AuthCode"))
            )
            auth_code_field.send_keys(otp)

            # reset the otp code
            otp = None

            # Wait for the verify button to be clickable
            verify_button = WebDriverWait(driver, 10).until(
                EC.element_to_be_clickable((By.ID, "btnVerify"))
            )
            verify_button.click()
            print("OTP entered and verify button clicked")

            # Wait for the page to load after verification
            # You might need to adjust this depending on what element appears on the next page
            WebDriverWait(driver, 20).until(
                EC.presence_of_element_located((By.ID, "tab_daily"))
            )
             
            print("Logged in successfully")

            # Navigate to the specified URL after logging in
            driver.get("https://mytools.gatewayedi.com/ManageClaims/ClaimStatus.aspx")
            # Wait for the AltSearch dropdown to be present and clickable
            alt_search_dropdown = WebDriverWait(driver, 10).until(
                EC.element_to_be_clickable((By.ID, "AltSearch"))
            )
            print("Select object created")
            # Create a Select object
            select = Select(alt_search_dropdown)


            # Select the 'Provider' option
            select.select_by_value("Provider")

            # Wait for the ProviderLastName input to be present and visible
            provider_last_name = WebDriverWait(driver, 10).until(
                EC.visibility_of_element_located((By.ID, "ProviderLastName"))
            )
            provider_last_name.send_keys("Maxwell")

            # Wait for the ProviderFirstName input to be present and visible
            provider_first_name = WebDriverWait(driver, 10).until(
                EC.visibility_of_element_located((By.ID, "ProviderFirstName"))
            )
            provider_first_name.send_keys("Andrew")

            # Wait for the ProviderStartDate input to be present and visible
            print("Provider names entered")

            # TODO: change dates to be dynamic
            start_date = "1/1/2021"
            end_date = "12/31/2021"

            start_date_parts = start_date.split("/")
            end_date_parts = end_date.split("/")

            start_month = start_date_parts[0]
            start_day = start_date_parts[1]
            start_year = start_date_parts[2]

            end_month = end_date_parts[0]
            end_day = end_date_parts[1]
            end_year = end_date_parts[2]

            # Wait for the ProviderSubDateStartMonth input to be present and visible
            provider_start_month = WebDriverWait(driver, 10).until(
                EC.visibility_of_element_located((By.ID, "ProviderSubDateStartMonth"))
            )
            provider_start_month.send_keys(start_month)

            # Wait for the ProviderSubDateStartDay input to be present and visible
            provider_start_day = WebDriverWait(driver, 10).until(
                EC.visibility_of_element_located((By.ID, "ProviderSubDateStartDay"))
            )
            provider_start_day.send_keys(start_day)

            # Wait for the ProviderSubDateStartYear input to be present and visible
            provider_start_year = WebDriverWait(driver, 10).until(
                EC.visibility_of_element_located((By.ID, "ProviderSubDateStartYear"))
            )
            provider_start_year.send_keys(start_year)
            # Wait for the ProviderSubDateEndMonth input to be present and visible
            provider_end_month = WebDriverWait(driver, 10).until(
                EC.visibility_of_element_located((By.ID, "ProviderSubDateEndMonth"))
            )
            provider_end_month.send_keys(end_month)

            # Wait for the ProviderSubDateEndDay input to be present and visible
            provider_end_day = WebDriverWait(driver, 10).until(
                EC.visibility_of_element_located((By.ID, "ProviderSubDateEndDay"))
            )
            provider_end_day.send_keys(end_day)

            # Wait for the ProviderSubDateEndYear input to be present and visible
            provider_end_year = WebDriverWait(driver, 10).until(
                EC.visibility_of_element_located((By.ID, "ProviderSubDateEndYear"))
            )
            provider_end_year.send_keys(end_year)
            # Wait for the Create Report button to be clickable
            create_report_button = WebDriverWait(driver, 10).until(
                EC.element_to_be_clickable((By.ID, "btnCreateReportProviderButton"))
            )

            print("Create report button found")
            time.sleep(100000000)
            
            # Click the Create Report button
            create_report_button.click()

            print("report button clicked")
            print("Create Report button clicked")

            # Wait for the NumRows dropdown to be present and visible
            num_rows_dropdown = WebDriverWait(driver, 10).until(
                EC.visibility_of_element_located((By.NAME, "NumRows"))
            )

            # Create a Select object
            select = Select(num_rows_dropdown)
            all_option = WebDriverWait(driver, 10).until(
                EC.presence_of_element_located((By.XPATH, "//select[@name='NumRows']/option[text()='All']"))
            )
            all_value = all_option.get_attribute("value")

            # print("All value: ", all_value)
            
            # Select the "All" option
            select.select_by_value(all_value)

            # Wait for the page to reload after selecting "All"
            WebDriverWait(driver, 10).until(
                EC.staleness_of(num_rows_dropdown)
            )
            
            # HERE IS WHERE WE GET THE CLAIMS
            
            print("Selected 'All' from NumRows dropdown")  
            # Wait for the table with id "Data" to be present
            table = WebDriverWait(driver, 10).until(
                EC.presence_of_element_located((By.ID, "Data"))
            ) 

            # Find all tr elements within the table that have the class "parent"
            tr_elements = table.find_elements(By.CSS_SELECTOR, "tr.parent")
            
            print(f"Number of rows found: {len(tr_elements)}")
            # print("TR elements: ", tr_elements)
            # Extract claim information from each row
            claim_info_list = []
            for tr in tr_elements:
                try:
                    tr_id = tr.get_attribute("id")
                    if tr_id and tr_id.startswith("TR"):
                        claim_number = tr_id[2:]  # Remove the "TR" prefix
                        claim_info_list.append(claim_number)
                except Exception as e:
                    print(f"Error extracting claim info: {str(e)}")

            # print("Claim numbers found:", claim_info_list)
            # print(f"Total number of claims: {len(claim_info_list)}")


            # Save the list to a CSV file
            year = start_year
            csv_filename = f"claim_info_{year}.csv"
            with open(csv_filename, "w", newline="") as csvfile:
                writer = csv.writer(csvfile)
                writer.writerow(["Claim Number"])  # Write header
                for claim in claim_info_list:
                    writer.writerow([claim])

            print(f"Saved {len(claim_info_list)} claim numbers to {csv_filename}")

            print("Claim numbers saved to CSV")

            # time.sleep(100000000)   
            return {"status": "success", "message": "Logged in and navigated to Claim Status page"}
        except asyncio.TimeoutError:
            return {"status": "error", "message": "Timeout waiting for OTP"}

    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        driver.quit()

async def insert_claim_to_supabase(claim_data: dict):
    try:
        # Format and insert into claims table
        claim_record = {
            "claim_id": claim_data["claim_id"],
            "date_of_service": claim_data["date_of_service"],
            "worked_by": claim_data["worked_by"] or None,
            "worked_on": claim_data["worked_on"] if claim_data["worked_on"] else None,
            "charge": format_currency(claim_data["charge"]),
            "insurer": claim_data["insurer"],
            "payer_id": claim_data["payer_id"],
            "insured_id": claim_data["insured_id"],
            "patient": claim_data["patient"],
            "account_number": claim_data["account_number"],
            "patient_id": claim_data["patient_id"] or None,
            "referred_by": claim_data["referred_by"],
            "npi_referring": claim_data["npi_referring"],
            "submission_date": format_date(claim_data["submission_date"])
        }

        # Insert into claims table
        claims_response = supabase.table("claims").insert(claim_record).execute()
        print(f"Inserted claim {claim_data['claim_id']} into claims table")

        # Process and insert service lines
        for service_line in claim_data["service_lines"]:
            service_line_record = {
                "claim_id": claim_data["claim_id"],  # Foreign key to link with claims table
                "line_identifier": service_line["line_identifier"],
                "service_unit_code": service_line["service_unit_code"],
                "service_units": int(service_line["service_units"]),
                "date_of_service": service_line["date_of_service"],
                "place_of_service": service_line["place_of_service"],
                "modifiers": service_line["modifiers"] or None,
                "diagnosis_pointer": service_line["diagnosis_pointer"],
                "cpt_hcpcs": service_line["cpt_hcpcs"],
                "rendering_provider": service_line["rendering_provider"],
                "rendering_provider_npi": service_line["rendering_provider_npi"],
                "rendering_legacy_number": service_line["rendering_legacy_number"] or None,
                "ndc_codes": service_line["ndc_codes"] or None,
                "diagnosis_codes": service_line["diagnosis_codes"],
                "line_charge": format_currency(service_line["line_charge"]),
                "taxonomy_code": service_line["taxonomy_code"]
            }

            # Insert into service_line table
            service_line_response = supabase.table("service_lines").insert(service_line_record).execute()
            print(f"Inserted service line {service_line['line_identifier']} for claim {claim_data['claim_id']}")

        return {"status": "success", "message": f"Claim {claim_data['claim_id']} and its service lines inserted successfully"}
    except Exception as e:
        print(f"Error inserting claim {claim_data['claim_id']} into Supabase: {str(e)}")
        return {"status": "error", "message": str(e)}

@app.post("/trizetto-scrape-claims")
async def scrape_claims():
    global otp_value
    chrome_options = Options()
    # chrome_options.add_argument("--headless")  # Run in headless mode (optional)
    # chrome_options.add_argument("--headless")

    service = Service(ChromeDriverManager().install())
    driver = webdriver.Chrome(service=service, options=chrome_options)
    # chrome_options.add_argument("--disable-gpu")
    # chrome_options.add_argument("--no-sandbox")
    # chrome_options.add_argument("--window-size=1920,1080")

    try:
        url = "https://mytools.gatewayedi.com/LogOn"
        driver.get(url)
        print(f"Page title: {driver.title}")

        username_field = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, "UserName"))
        )
        password_field = driver.find_element(By.ID, "Password")

        username_field.send_keys(USERNAME)
        password_field.send_keys(PASSWORD)
        print("Information entered into login fields")

        login_button = WebDriverWait(driver, 10).until(
            EC.element_to_be_clickable((By.ID, "login-button"))
        )
        login_button.click()
        print("Login button clicked")

        mfa_text_button = WebDriverWait(driver, 20).until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, "button.mfa-generate-otp#mfa-text-btn"))
        )
        driver.execute_script("arguments[0].scrollIntoView(true);", mfa_text_button)
        time.sleep(2)
        driver.execute_script("arguments[0].click();", mfa_text_button)
        print("MFA text button clicked")

        # Wait for the OTP to be received (max 60 seconds)
        try:
            await asyncio.wait_for(otp_event.wait(), timeout=60)
            otp = otp_value
            print("OTP received: ", otp)

            # Wait for the AuthCode input field to be present
            auth_code_field = WebDriverWait(driver, 10).until(
                EC.presence_of_element_located((By.ID, "AuthCode"))
            )
            auth_code_field.send_keys(otp)

            # reset the otp code
            otp = None

            # Wait for the verify button to be clickable
            verify_button = WebDriverWait(driver, 10).until(
                EC.element_to_be_clickable((By.ID, "btnVerify"))
            )
            verify_button.click()
            print("OTP entered and verify button clicked")

            # Wait for the page to load after verification
            # You might need to adjust this depending on what element appears on the next page
            WebDriverWait(driver, 20).until(
                EC.presence_of_element_located((By.ID, "tab_daily"))
            )
             
            print("Logged in successfully")
            # Navigate to the specified URL after logging in
            # driver.get("https://mytools.gatewayedi.com/ManageClaims/ClaimStatus.aspx"

            claim_ids = []
            for year in ['2024', '2023', '2022']:
                with open(f'claim_info_{year}.csv', mode='r') as file:
                    csv_reader = csv.reader(file)
                    next(csv_reader)  # Skip the header
                    for row in csv_reader:
                        claim_ids.append(row[0])  # Assuming the claim number is in the first column 


            def get_claim_field_value(field_name):
                try:
                    # Normalize the field label to account for any extra spaces or special characters
                    field_label = f"{field_name.strip()}:"

                    # Find all label <td> elements
                    label_tds = driver.find_elements(By.XPATH, "//td[strong]")
                    for label_td in label_tds:
                        # Extract the label text using get_attribute('textContent')
                        label_text = label_td.find_element(By.XPATH, "./strong").get_attribute('textContent')
                        # Normalize the label text
                        label_text = label_text.replace('\u00A0', ' ').strip()
                        if label_text == field_label:
                            # Found the matching label
                            # Get the following sibling <td>
                            value_td = label_td.find_element(By.XPATH, "following-sibling::td[1]")
                            # Extract value from <div> if present
                            div_elements = value_td.find_elements(By.XPATH, "./div")
                            if div_elements:
                                value = div_elements[0].get_attribute('textContent').strip()
                            else:
                                value = value_td.get_attribute('textContent').strip()
                            # print(f"Extracted value for '{field_name}': '{value}'")
                            return value
                    # If no matching label was found
                    print(f"Field '{field_name}' not found.")
                    return ''
                except Exception as e:
                    print(f"Error retrieving field '{field_name}': {e}")
                    return ''


            def get_worked_by_and_worked_on():
                worked_by = ''
                worked_on = ''
                try:
                    # Extract 'Worked by' value
                    worked_by_div = WebDriverWait(driver, 10).until(
                        EC.presence_of_element_located((By.ID, "WorkedByNameValue"))
                    )
                    worked_by = worked_by_div.get_attribute('textContent').strip()
                    print(f"Extracted 'Worked by': {worked_by}")
                except Exception as e:
                    print(f"Error retrieving 'Worked by': {e}")

                try:
                    # Extract 'Worked on' value
                    worked_on_div = WebDriverWait(driver, 10).until(
                        EC.presence_of_element_located((By.ID, "WorkedOnValue"))
                    )
                    worked_on = worked_on_div.get_attribute('textContent').strip()
                    print(f"Extracted 'Worked on': {worked_on}")
                except Exception as e:
                    print(f"Error retrieving 'Worked on': {e}")

                return worked_by, worked_on


            def extract_worked_info():
                worked_by = ''
                worked_on = ''
                try:
                    # Extract 'Worked by' value
                    worked_by_div = WebDriverWait(driver, 10).until(
                        EC.presence_of_element_located((By.ID, "WorkedByNameValue"))
                    )
                    worked_by = worked_by_div.get_attribute('textContent').strip()
                    print(f"Extracted 'Worked by': {worked_by}")
                except Exception as e:
                    print(f"Error retrieving 'Worked by': {e}")

                try:
                    # Extract 'Worked on' value
                    worked_on_div = WebDriverWait(driver, 10).until(
                        EC.presence_of_element_located((By.ID, "WorkedOnValue"))
                    )
                    worked_on = worked_on_div.get_attribute('textContent').strip()
                    print(f"Extracted 'Worked on': {worked_on}")
                except Exception as e:
                    print(f"Error retrieving 'Worked on': {e}")

                return worked_by, worked_on
                
 
            for claim_id in claim_ids:
                driver.get(f"https://mytools.gatewayedi.com/ClaimDetail.aspx?FromClaimStatus=true&mode=sos&ClaimId={claim_id}")
                # time.sleep(100000)  
                claim_id_element = WebDriverWait(driver, 10).until(
                    EC.presence_of_element_located((By.XPATH, "//td[strong[text()='Claim ID:']]/following-sibling::td[1]"))
                )

                # print("Claim ID element found")

                # wait for WorkedBy and WorkedOn to load
                worked_by_element = WebDriverWait(driver, 10).until(
                    EC.presence_of_element_located((By.ID, "WorkedByNameValue"))
                )
                worked_on_element = WebDriverWait(driver, 10).until(
                    EC.presence_of_element_located((By.ID, "WorkedOnValue"))
                )

                # get the text from the worked_by_element and worked_on_element
                worked_by = worked_by_element.get_attribute('textContent').strip()
                worked_on = worked_on_element.get_attribute('textContent').strip()

                # print(f"Extracted 'Worked by': {worked_by}")
                # print(f"Extracted 'Worked on': {worked_on}")

                # # Add debug information
                # print(f"WorkedByNameValue element: {worked_by_element.get_attribute('outerHTML')}")
                # print(f"WorkedOnValue element: {worked_on_element.get_attribute('outerHTML')}")

                claim_data = {
                    "claim_id": claim_id_element.text.strip(),
                    "date_of_service": get_claim_field_value('Date of Service'),
                    "worked_by": worked_by,
                    "worked_on": worked_on,
                    "charge": get_claim_field_value('Charge'),
                    "insurer": get_claim_field_value('Insurer'),
                    "payer_id": get_claim_field_value('Payer ID'),
                    "insured_id": get_claim_field_value('Insured ID'),
                    "patient": get_claim_field_value('Patient'),
                    "account_number": get_claim_field_value('Account Number'),
                    "patient_id": get_claim_field_value('Patient ID'),
                    "referred_by": get_claim_field_value('Referred by'),
                    "npi_referring": get_claim_field_value('NPI Referring'),
                    "submission_date": get_claim_field_value('Submission Date')
                }
                
                service_lines = []
                current_service_line_data = None
                trs = driver.find_elements(By.XPATH, "//table[@id='ServiceLineTable']//tr")

                for tr in trs:
                    # Check if the 'tr' contains a 'Service Line' header
                    header_elements = tr.find_elements(By.XPATH, ".//strong")
                    if header_elements:
                        header_text = header_elements[0].get_attribute('textContent')
                        # Replace non-breaking spaces with regular spaces
                        header_text = header_text.replace('\u00A0', ' ').strip()
                        if 'Service Line:' in header_text:
                            service_line_number = header_text
                            # Starting a new service line
                            if current_service_line_data:
                                service_lines.append(current_service_line_data)
                            current_service_line_data = {}
                            continue
                    tr_class = tr.get_attribute('class') or ''
                    if 'child' in tr_class:
                        # Process this tr
                        tds = tr.find_elements(By.XPATH, "./td")
                        for i in range(0, len(tds), 2):
                            key_td = tds[i]
                            value_td = tds[i+1] if i+1 < len(tds) else None

                            # Extract key text from <strong> tag if it exists
                            key_strong_elements = key_td.find_elements(By.XPATH, ".//strong")
                            if key_strong_elements:
                                key_text = key_strong_elements[0].get_attribute('textContent')
                            else:
                                key_text = key_td.get_attribute('textContent')

                            # Replace non-breaking spaces and strip
                            key = key_text.replace('\u00A0', ' ').strip(': ').strip()

                            # Normalize key
                            key = key.lower().replace(' ', '_').replace('#', 'number')

                            # Extract value text
                            if value_td:
                                value_text = value_td.get_attribute('textContent')
                                value = value_text.replace('\u00A0', ' ').strip()
                            else:
                                value = ''

                            if key:
                                # Map the key to your desired field names
                                key_to_field = {
                                    'line_identifier': 'line_identifier',
                                    'service_unit_code': 'service_unit_code',
                                    'service_units': 'service_units',
                                    'date_of_service': 'date_of_service',
                                    'place_of_service': 'place_of_service',
                                    'line_charge': 'line_charge',
                                    'modifiers': 'modifiers',
                                    'diagnosis_pointer': 'diagnosis_pointer',
                                    'cpt/hcpcs': 'cpt_hcpcs',
                                    'rendering_provider': 'rendering_provider',
                                    'rendering_provider_npi': 'rendering_provider_npi',
                                    'rendering_legacy_number': 'rendering_legacy_number',
                                    'ndc_codes': 'ndc_codes',
                                    'diagnosis_codes': 'diagnosis_codes',
                                    'taxonomy_code': 'taxonomy_code',
                                }
                                field_name = key_to_field.get(key)
                                if field_name:
                                    current_service_line_data[field_name] = value

                # Append the last service line data
                if current_service_line_data:
                    service_lines.append(current_service_line_data)

                claim_data["service_lines"] = service_lines
                # print(claim_data)
                await insert_claim_to_supabase(claim_data)

            return {"status": "success", "message": "Claims scraped and inserted into Supabase"}
        except asyncio.TimeoutError:
            return {"status": "error", "message": "Timeout waiting for OTP"}

    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        driver.quit()

async def process_claims_json():
    try:
        offset = 0
        limit = 1000
        total_processed = 0
        total_claims = 0

        # First, get the total count of claims
        count_response = supabase.table("claims_json").select("*", count="exact").execute()
        total_claims = count_response.count

        print(f"Total claims to process: {total_claims}")

        while offset < total_claims:
            # Fetch claim_json records from the claims_json table with pagination
            response = supabase.table("claims_json").select("claim_json").range(offset, offset + limit - 1).execute()
            claims_json = response.data

            if not claims_json:
                print("No more records to process. This is unexpected.")
                break

            for claim in claims_json:
                try:
                    claim_data = claim.get('claim_json', {})
                    # Format and insert into claims table
                    claim_record = {
                        "claim_id": claim_data.get("claim_id"),
                        "date_of_service": claim_data.get("date_of_service"),
                        "worked_by": claim_data.get("worked_by") or None,
                        "worked_on": claim_data.get("worked_on") or None,
                        "charge": format_currency(claim_data.get("charge", 0)),
                        "insurer": claim_data.get("insurer"),
                        "payer_id": claim_data.get("payer_id"),
                        "insured_id": claim_data.get("insured_id"),
                        "patient": claim_data.get("patient"),
                        "account_number": claim_data.get("account_number"),
                        "patient_id": claim_data.get("patient_id") or None,
                        "referred_by": claim_data.get("referred_by"),
                        "npi_referring": claim_data.get("npi_referring")
                    }
                    # Insert into claims table
                    claims_response = supabase.table("claims").insert(claim_record).execute()
                    print(f"Inserted claim {claim_data.get('claim_id')} into claims table")
                    # Process and insert service lines
                    for service_line in claim_data.get("service_lines", []):
                        try:
                            service_line_record = {
                                "claim_id": claim_data.get("claim_id"),  # Foreign key to link with claims table
                                "line_identifier": service_line.get("line_identifier"),
                                "service_unit_code": service_line.get("service_unit_code"),
                                "service_units": int(service_line.get("service_units", 0)),
                                "date_of_service": service_line.get("date_of_service"),
                                "place_of_service": service_line.get("place_of_service"),
                                "modifiers": service_line.get("modifiers") or None,
                                "diagnosis_pointer": service_line.get("diagnosis_pointer"),
                                "cpt_hcpcs": service_line.get("cpt_hcpcs"),
                                "rendering_provider": service_line.get("rendering_provider"),
                                "rendering_provider_npi": service_line.get("rendering_provider_npi"),
                                "rendering_legacy_number": service_line.get("rendering_legacy_number") or None,
                                "ndc_codes": service_line.get("ndc_codes") or None,
                                "diagnosis_codes": service_line.get("diagnosis_codes"),
                                "line_charge": format_currency(service_line.get("line_charge", 0)),
                                "taxonomy_code": service_line.get("taxonomy_code")
                            }
                            # Insert into service_line table
                            service_line_response = supabase.table("service_line").insert(service_line_record).execute()
                            print(f"Inserted service line {service_line.get('line_identifier')} for claim {claim_data.get('claim_id')}")
                        except Exception as e:
                            print(f"Error processing service line for claim {claim_data.get('claim_id')}: {str(e)}")
                            continue  # Continue with next service line
                    total_processed += 1
                except Exception as e:
                    print(f"Error processing claim {claim_data.get('claim_id', 'Unknown')}: {str(e)}")
                    continue  # Continue with next claim

            offset += len(claims_json)  # Increment by actual number of processed claims
            print(f"Processed {total_processed} out of {total_claims} claims")

        if total_processed < total_claims:
            print(f"Warning: Processed {total_processed} claims, but expected {total_claims}")

        return {"status": "success", "message": f"Processed and inserted {total_processed} out of {total_claims} claims and their service lines"}
    except Exception as e:
        print(f"Error processing claims: {str(e)}")
        return {"status": "error", "message": str(e)}


def format_date_range(date_range_str):
    # Assuming date_range_str is in the format "MM/DD/YYYY - MM/DD/YYYY"
    start_date_str, end_date_str = date_range_str.split(" - ")
    start_date = datetime.datetime.strptime(start_date_str, "%m/%d/%Y").date()
    end_date = datetime.datetime.strptime(end_date_str, "%m/%d/%Y").date()
    return f"{start_date.isoformat()} - {end_date.isoformat()}"

def format_date(date_str):
    if not date_str:
        return None
    return datetime.datetime.strptime(date_str, "%m/%d/%Y").date().isoformat()
    
def format_currency(currency_str):
    # Remove '$' and ',' and convert to float
    return float(currency_str.replace('$', '').replace(',', ''))

# Add this new endpoint to process claims_json
@app.post("/process-claims-json")
async def process_claims_json_endpoint():
    return await process_claims_json()

if __name__ == "__main__":
    uvicorn.run("app:app", host='0.0.0.0', port=8000, reload=True)