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
from bs4 import BeautifulSoup
import requests
from underpayment_detection import UnderpaymentDetection
from supabase import create_client, Client
import os
from dotenv import load_dotenv
import csv
import json
from uuid import uuid4
from datetime import datetime
import re

load_dotenv()

app = FastAPI()
trizetto_driver = TrizettoDriver()
auth_service = AuthService()

BASE_URL = "https://mytools.gatewayedi.com"
USERNAME = "AllHOTV"
PASSWORD = "Allanianstevenlawrence1!"

# Global variables for OTP handling
otp_event = asyncio.Event()
otp_value = None

supabase_url = os.getenv("SUPABASE_URL")
supabase_key = os.getenv("SUPABASE_KEY")
supabase: Client = create_client(supabase_url, supabase_key)


@app.post("/auth/twilio-webhook")
async def process_auth(request: Request):
    global otp_value
    form = await request.form()
    body = form["Body"]
    otp_value = body[-7:-1]
    otp_event.set()  # Signal that the OTP has been received
    resp = MessagingResponse()
    resp.message("OTP received, thank you!")
    return str(resp)


@app.post("/login-whead")
async def login_whead():
    global otp_value, otp_event
    chrome_options = Options()
    # chrome_options.add_argument("--headless")
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    chrome_options.add_argument("--window-size=1920,1080")
    service = Service(ChromeDriverManager().install())
    driver = webdriver.Chrome(service=service, options=chrome_options)

    try:
        # Reset OTP value and event at the start of each login attempt
        otp_value = None
        otp_event.clear()

        # Login sequence
        url = "https://mytools.gatewayedi.com/LogOn"
        driver.get(url)

        username_field = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, "UserName"))
        )
        password_field = driver.find_element(By.ID, "Password")

        username_field.send_keys(USERNAME)
        password_field.send_keys(PASSWORD)

        login_button = WebDriverWait(driver, 10).until(
            EC.element_to_be_clickable((By.ID, "login-button"))
        )
        login_button.click()

        mfa_text_button = WebDriverWait(driver, 20).until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, "button.mfa-generate-otp#mfa-text-btn"))
        )
        driver.execute_script("arguments[0].scrollIntoView(true);", mfa_text_button)
        time.sleep(2)
        driver.execute_script("arguments[0].click();", mfa_text_button)

        # Wait for the OTP to be received (max 60 seconds)
        try:
            await asyncio.wait_for(otp_event.wait(), timeout=60)
            otp = otp_value

            # Wait for the AuthCode input field to be present
            auth_code_field = WebDriverWait(driver, 10).until(
                EC.presence_of_element_located((By.ID, "AuthCode"))
            )
            auth_code_field.send_keys(otp)

            # reset the otp code
            otp = None

            # Verify button click
            verify_button = WebDriverWait(driver, 10).until(
                EC.element_to_be_clickable((By.ID, "btnVerify"))
            )
            verify_button.click()

            # Wait for the page to load after verification
            WebDriverWait(driver, 20).until(
                EC.presence_of_element_located((By.ID, "tab_daily"))
            )

            from datetime import datetime

            # Get the current date
            current_date = datetime.now()

            # Split the date into month, day, and year as strings
            # month = str(current_date.month).zfill(2)  # Ensure month is always two digits
            # day = str(current_date.day).zfill(2)  # Ensure day is always two digits
            # year = str(current_date.year)

            month1 = "10"
            day1 = "3"
            year1 = "2024"

            month2 = "10"
            day2 = "17"
            year2 = "2024"

            # Construct the ra_link using the current date
            ra_link = f"https://mytools.gatewayedi.com/ManagePayments/RemittanceDisplay/SelectRemits.aspx?SearchType=Check+Date&QryId=&SelectRange=&CheckStartMonth={month1}&CheckStartDay={day1}&CheckStartYear={year1}&CheckEndMonth={month2}&CheckEndDay={day2}&CheckEndYear={year2}&ShowPreviouslyDownloaded=on&CheckNumber=&CheckAmount=&ProviderId=&PayeeAddress=&NPI=&FederalTaxId=&PayerListPayerId=&PayerId=&PayerClaimControlNumber=&PatientLastName=&PatientFirstName=&PatientCtrlNum=&CreatedDateMonth=&CreatedDateDay=&CreatedDateYear=&DownloadDateMonth=&DownloadDateDay=&DownloadDateYear=&Submit=Search#anchorForPageLoad"
            driver.get(ra_link)

            # time.sleep(1000000)

            links = []
            for tr in driver.find_elements(By.CSS_SELECTOR, "tr.parent"):
                id = tr.get_attribute('id')
                link = f"https://mytools.gatewayedi.com/ManagePayments/RemittanceDisplay/ViewStandard.aspx?sID={id[2:]}&SortBy=&SortOrder=&PatientIdSort=false"
                links.append(link)

            # Iterate through each link
            for link in links:
                # Navigate to the current remittance link
                driver.get(link)

                # Scraping the page content
                html_content = driver.page_source
                soup = BeautifulSoup(html_content, 'html.parser')

                transaction_date = ""
                claim_id = ""
                payer_name = ""

                # Extract payer name and check date
                check_info = soup.find('table', class_='CheckTable')
                if check_info:
                    try:
                        payer_name_h2 = soup.select_one('table.CheckTable tr h2')
                        if payer_name_h2:
                            payer_name = payer_name_h2.text.strip()
                        else:
                            payer_name = "Unknown"

                    except Exception as e:
                        print(f"Error finding payer name: {str(e)}, defaulting to Unknown")
                        payer_name = "Unknown"
                    # print("payer_name:", payer_name)

                    check_date_span = check_info.find('span', string='Created Date:')
                    transaction_date = check_date_span.find_next_sibling(text=True).strip() if check_date_span else "Unknown"
                    month, day, year = transaction_date.split('/')
                    transaction_date = int(f"{year}{month:0>2}{day:0>2}")
                # else:
                #     payer_name = "Unknown"
                #     transaction_date = "Unknown"
                
                # Extracting payer information
                check_table = soup.find('table', class_='CheckTable')
                payer_h2 = check_table.find('h2') if check_table else None
                payer = payer_h2.find_next_sibling(text=True).strip() if payer_h2 and payer_h2.find_next_sibling(text=True) else "Unknown Payer"
                begin_service_date = ""
                # Find all claim tables and service tables
                claim_tables = soup.find_all('table', class_='ClaimTable')
                service_tables = soup.find_all('table', class_='ServiceTable')
                
                for claim_table, service_table in zip(claim_tables, service_tables):
                    linker = str(uuid4())
                    # Extract patient name and group#
                    patient_name = claim_table.find('span', string='Patient Name:').find_next_sibling(text=True).strip()
                    patient_group = claim_table.find('span', string='Patient Group#:').find_next_sibling(text=True).strip()
                    payer_claim_control_span = claim_table.find('span', string='Payer Claim Control # / ICN#:')
                    payer_claim_control = payer_claim_control_span.parent.get_text(strip=True).replace('Payer Claim Control # / ICN#:', '').strip() if payer_claim_control_span else "Unknown"
                    claim_id_span = claim_table.find('span', string='Patient Account Number:')
                    claim_id = claim_id_span.find_next_sibling(text=True).strip() if claim_id_span else "Unknown"
                    billed_amount_span = claim_table.find('span', string='Billed Amount:')
                    billed_amount = billed_amount_span.find_next_sibling(text=True).strip() if billed_amount_span else "Unknown"

                    # Extract Member Identification #
                    member_id_spans = claim_table.find_all('span', string='Member Identification #:')
                    for span in member_id_spans:
                        next_sibling = span.find_next_sibling()
                        if next_sibling and 'Corrected' in next_sibling.get_text():
                            member_id = next_sibling.get_text().strip().split()[0]  # Get the ID before 'Corrected'
                            break
                        elif span.next_sibling:
                            member_id = span.next_sibling.strip()
                            break

                    created_date_span = claim_table.find('span', string='Created Date:')
                    if created_date_span:
                        created_date = created_date_span.find_next_sibling(text=True)
                        if not created_date:
                            created_date = created_date_span.parent.get_text(strip=True).replace('Created Date:', '').strip()
                        else:
                            created_date = created_date.strip()
                    else:
                        created_date = "Unknown"

                    # Extract claim payment amount from the service table
                    last_row = service_table.find_all('tr')[-1]
                    claim_payment_amount = last_row.find_all('td')[2].get_text(strip=True)
                    billed_amount = last_row.find_all('td')[1].get_text(strip=True)
                    patient_responsibility = sum([parse_amount(last_row.find_all('td')[i].get_text(strip=True)) for i in [3, 4, 5]])

                    service_lines = []
                    
                    # Process service lines
                    for row in service_table.find_all('tr')[2:]:  # Skip header rows
                        cols = row.find_all('td')
                        if len(cols) >= 15:  # Ensure we have enough columns
                            begin_service_date = cols[0].get_text(strip=True)
                            paid_units = cols[3].get_text(strip=True)
                            proc_rev_code_mods = cols[4].get_text(strip=True).split(',')
                            if(proc_rev_code_mods[0] == "1"):
                                proc_rev_code = proc_rev_code_mods[1]
                                mods = list(set([mod.strip() for mod in proc_rev_code_mods[2:] if len(mod.strip()) != 5]))
                            else:
                                proc_rev_code = proc_rev_code_mods[0]
                                mods = list(set([mod.strip() for mod in proc_rev_code_mods[1:] if len(mod.strip()) != 5]))

                            try:
                                billed_amount_service_line = parse_amount(cols[5].get_text(strip=True))
                                allowed_amount = parse_amount(cols[6].get_text(strip=True))
                                deduct_amount = parse_amount(cols[7].get_text(strip=True))
                                coins_amount = parse_amount(cols[8].get_text(strip=True))
                                copay_amount = parse_amount(cols[9].get_text(strip=True))
                                late_filing_red = parse_amount(cols[10].get_text(strip=True))
                                
                                # Handle multiple other adjustments
                                other_adjusts_text = cols[11].get_text(separator='\n', strip=True)
                                other_adjusts = [parse_amount(adj.strip()) for adj in other_adjusts_text.split('\n')]

                                # Handle multiple adjustment codes
                                adjust_codes_text = cols[12].get_text(separator='\n', strip=True)
                                adjust_codes = [code.strip() for code in adjust_codes_text.split('\n')]

                                
                                provider_paid = parse_amount(cols[13].get_text(strip=True))
                                remark_codes = cols[14].get_text(strip=True)
                            except Exception as e:
                                print(f"Error processing amounts: {str(e)}")
                                print(f"Problematic row data: {[col.get_text(strip=True) for col in cols]}")
                                continue
                            
                            month, day, year = begin_service_date.split('/')
                            begin_service_date = int(f"{year}{month:0>2}{day:0>2}")
                            
                            # Create adjustments list in the new format
                            adjustments = []
                            for code, amount in zip(adjust_codes, other_adjusts):
                                try:
                                    group_code, reason_code = code.split('-', 1)
                                except ValueError:
                                    # If the code doesn't contain a hyphen, use the whole code as the reason_code
                                    group_code = "Unknown"
                                    reason_code = code

                                adjustments.append({
                                    "group_code": group_code,
                                    "reason_code": reason_code,
                                    "adjustment_amount": amount
                                })

                            # Format remark codes
                            formatted_remark_codes = [{"remark_code": code.strip()} for code in remark_codes.split()]
                            
                            service_line = {
                                "procedure_code": proc_rev_code.strip(),
                                "billed_amount": billed_amount_service_line,
                                "paid_amount": allowed_amount,
                                "adjustments": adjustments,
                                "remarks": formatted_remark_codes,  # Updated format
                                "claim_id": claim_id,
                                "payer_claim_control": payer_claim_control,
                                "modifiers": mods,
                                "payer_name": payer_name,
                                "deductible": deduct_amount,
                                "copay": copay_amount,
                                "coinsurance": coins_amount,
                                "total_pr": deduct_amount + copay_amount + coins_amount,
                                "linker": linker,
                                "service_date": begin_service_date
                            }
                            
                            service_lines.append(service_line)


 
                    everthing_json_data = {
                        "patient_name": patient_name,
                        "paid_amount": parse_amount(claim_payment_amount),
                        "transaction_date": transaction_date,
                        "billed_amount": parse_amount(billed_amount),
                        "patient_responsibility": patient_responsibility,
                        "payer_claim_control": payer_claim_control,
                        "claim_id": claim_id,
                        "patient_id": member_id,
                        "status": 1 if parse_amount(claim_payment_amount) > 0 else 4,
                        "linker": linker,
                        "payer_name": payer_name,
                        "service_date": begin_service_date
                    }

                    # Create the new cpt_modifiers list
                    cpt_modifiers = []
                    for service in service_lines:
                        cpt = service['procedure_code']
                        mods = [int(mod) for mod in service['modifiers'] if mod.isdigit()]
                        # print("cpt:", cpt)
                        # print("mods:", mods)
                        cpt_modifiers.append([cpt, mods])  # Always append, even if mods is empty

                    # Insert the data into the database
                    supabase.table('ian_ra').insert(everthing_json_data).execute()
                    supabase.table('ian_service_lines').insert(service_lines).execute()

                    # supabase.table('ra').insert(everthing_json_data).execute()
                    # supabase.table('ra_service_lines').insert(service_lines).execute()   

                    # print("cpt_modifiers:", cpt_modifiers)

            # Return the success message
            return {"status": "success", "message": "Remittance links processed successfully"}
    
        except asyncio.TimeoutError:
            return {"status": "error", "message": "Timeout waiting for OTP"}

    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        driver.quit()

def parse_amount(amount_str):
    if isinstance(amount_str, float):
        return amount_str
    amount_str = str(amount_str).replace('$', '').replace(',', '')
    
    # Use regex to split the string into separate numbers
    amounts = re.findall(r'-?\d+\.?\d*', amount_str)
    
    parsed_amounts = []
    for amt in amounts:
        try:
            parsed_amounts.append(float(amt))
        except ValueError:
            print(f"Error parsing individual amount: '{amt}'")
            parsed_amounts.append(0.0)
    
    return parsed_amounts if len(parsed_amounts) > 1 else parsed_amounts[0] if parsed_amounts else 0.0

if __name__ == "__main__":
    uvicorn.run("app:app", host='0.0.0.0', port=8000, reload=True)
