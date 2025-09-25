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
from datetime import datetime, timedelta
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


supabase_url = "https://okqwyrhqmgeezvexlohm.supabase.co"
supabase_key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9rcXd5cmhxbWdlZXp2ZXhsb2htIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNDQwNDgzNywiZXhwIjoyMDM5OTgwODM3fQ.iR8iEqlP5mpUXpB7elJqM3PcQ0fIUP-fQrvTBq2i2QQ"
supabase: Client = create_client(supabase_url, supabase_key)

def ra_exists(everything_json):
    """
    Check if a remittance advice (RA) already exists in the 'ian_ra' table
    based on patient_name, service_date, transaction_date, status, billed_amount, and paid_amount.
    """
    result = supabase.table('ian_ra_2').select('*')\
        .eq('patient_name', everything_json["patient_name"])\
        .eq('service_date', everything_json["service_date"])\
        .eq('transaction_date', everything_json["transaction_date"])\
        .eq('status', everything_json["status"])\
        .eq('billed_amount', everything_json["billed_amount"])\
        .eq('paid_amount', everything_json["paid_amount"]).execute()
    
    return len(result.data) > 0  # If any results are returned, the RA exists

def parse_numeric(value, nullable):
    """
    Attempts to parse a value as a float or integer.
    Returns the value if it can be parsed, otherwise returns a default value.
    """
    try:
        # Remove any non-numeric characters such as commas or dollar signs
        value = str(value).replace('$', '').replace(',', '')
        return float(value) if '.' in value else int(value)
    except (ValueError, TypeError):
        if nullable:
            return None
        else: 
            return 0
        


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

            

            # month1 = "06"
            # day1 = "1"
            # year1 = "2014"

            # month2 = "10"
            # day2 = "20"
            # year2 = "2024"
            start_date = datetime(2017, 2, 19)
            # End date: October 20, 2024
            end_date = datetime(2024, 10, 28)
            # 60-day interval
            delta = timedelta(days=60)
            current_start = start_date


# new start 2023 11 30 - 12 29



#rerun the december of 2015 and avoid duplicates
#do this for 
            while current_start <= end_date:
                current_end = min(current_start + delta, end_date)

                # Format the current date range for the query
                month1 = str(current_start.month).zfill(2)
                day1 = str(current_start.day).zfill(2)
                year1 = str(current_start.year)

                month2 = str(current_end.month).zfill(2)
                day2 = str(current_end.day).zfill(2)
                year2 = str(current_end.year)

                # Construct the remittance advice link using the current date range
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
                    WebDriverWait(driver, 10).until(EC.presence_of_element_located((By.CLASS_NAME, 'ServiceTable')))
                    time.sleep(1)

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

                        check_date_span = check_info.find('span', string='Check Date:')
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

                        status_span = claim_table.find('span', string='Claim Status:')
                        status_text = status_span.find_next_sibling(text=True).strip() if status_span else "Unknown"
                        status = 1
                        if status_text == "Processed as Secondary":
                            status = 2
                        elif status_text == "Denied":
                            status = 4
                        elif "Processed as Primary, Forwarded to Additional Payer(s)" in status_text:
                            status = 19
                        elif status_text == "Reversal of Previous Payment":
                            status = 22


                        # Extract Member Identification #
                        member_id=""
                        member_id_spans = claim_table.find_all('span', string='Member Identification #:')
                        for span in member_id_spans:
                            next_sibling = span.find_next_sibling()
                            if next_sibling and 'Corrected' in next_sibling.get_text():
                                member_id = next_sibling.get_text().strip().split()[0]  # Get the ID before 'Corrected'
                                break
                            elif span.next_sibling:
                                member_id = span.next_sibling.strip()
                                break

                        insured_id=""

                        insured_id_spans = claim_table.find_all('span', string='Insured Member Identification:')
                        for span in insured_id_spans:
                            next_sibling = span.find_next_sibling()
                            if next_sibling and 'Corrected' in next_sibling.get_text():
                                insured_id = next_sibling.get_text().strip().split()[0]  # Get the ID before 'Corrected'
                                break
                            elif span.next_sibling:
                                insured_id = span.next_sibling.strip()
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
                        claim_payment_amount = last_row.find_all('td')[-2].get_text(strip=True)
                        billed_amount = last_row.find_all('td')[1].get_text(strip=True)
                        patient_responsibility = sum([parse_amount(last_row.find_all('td')[i].get_text(strip=True)) for i in [3, 4, 5]])

                        service_lines = []
                        
                        # Process service lines
                        for row in service_table.find_all('tr')[2:-1]:  # Skip header rows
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
                                    if code:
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
                                formatted_remark_codes = [{"remark_code": code.strip()} for code in remark_codes.replace(",", "").split()]

                                service_line = {
                                    "procedure_code": proc_rev_code.strip(),
                                    "billed_amount": parse_numeric(billed_amount_service_line, True),
                                    "paid_amount": parse_numeric(provider_paid, True),
                                    "adjustments": adjustments,
                                    "remarks": formatted_remark_codes,  # Updated format
                                    "claim_id": claim_id,
                                    "payer_claim_control": payer_claim_control,
                                    "modifiers": mods,
                                    "payer_name": payer_name,
                                    "deductible": parse_numeric(deduct_amount, False),
                                    "copay": parse_numeric(copay_amount, False),
                                    "coinsurance": parse_numeric(coins_amount, False),
                                    "total_pr": deduct_amount + copay_amount + coins_amount,
                                    "linker": linker,
                                    "service_date": parse_numeric(begin_service_date, True),
                                    "trace_number": parse_numeric(transaction_date, True)
                                }
                                
                                service_lines.append(service_line)
                            else:
                                begin_service_date = cols[0].get_text(strip=True)
                                month, day, year = begin_service_date.split('/')
                                begin_service_date = int(f"{year}{month:0>2}{day:0>2}")
                                service_line = {
                                    "procedure_code": "NO SERVICE LINE INFORMATION AVAILABLE",
                                    "billed_amount": 0,
                                    "paid_amount": 0,
                                    "adjustments": [],
                                    "remarks": [],  # Updated format
                                    "modifiers": [],
                                    "linker": linker,
                                    "service_date": parse_numeric(begin_service_date, True),
                                    "trace_number": parse_numeric(transaction_date, True)
                                }
                                
                                service_lines.append(service_line)
                               

    
                        everthing_json_data = {
                            "patient_name": patient_name,
                            "paid_amount": parse_numeric(parse_amount(claim_payment_amount), True),
                            "transaction_date": parse_numeric(transaction_date, True),
                            "billed_amount": parse_amount(billed_amount),
                            "patient_responsibility": parse_numeric(patient_responsibility, True),
                            "payer_claim_control": payer_claim_control,
                            "claim_id": claim_id,
                            "patient_id": member_id if member_id is not None else "",
                            "insured_id": insured_id,
                            "status": status,
                            "linker": linker,
                            "payer_name": payer_name,
                            "service_date": parse_numeric(begin_service_date, True)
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
                        if not ra_exists(everthing_json_data):
                            supabase.table('ian_ra_2').insert(everthing_json_data).execute()
                            supabase.table('ian_service_lines_2').insert(service_lines).execute()

                        # supabase.table('ra').insert(everthing_json_data).execute()
                        # supabase.table('ra_service_lines').insert(service_lines).execute()   

                        # print("cpt_modifiers:", cpt_modifiers)

                        # try:
                        #     print("claim_payment_amount:", parse_amount(claim_payment_amount))
                        #     print("payer_name:", payer_name)
                        #     print("cpt_modifiers:", cpt_modifiers)
                            
                        #     underpayment_bool, fee_schedule = UnderpaymentDetection(supabase).detect_underpayments(cpt_modifiers, payer_name, parse_amount(claim_payment_amount))

                        #     print("fee_schedule:", fee_schedule)

                        #     variance = parse_amount(claim_payment_amount) - fee_schedule

                        #     if underpayment_bool:
                        #         underpayment_data = {
                        #             "id": uuid.uuid4(),
                        #             "created_at": datetime.now(),
                        #             "transaction_date": transaction_date,
                        #             "patient_name": patient_name,
                        #             "payer": payer_name,
                        #             "paid_amount": parse_amount(claim_payment_amount),
                        #             "payer-group": payer_group,
                        #             "variance": variance,
                        #             "linker": linker
                        #         }
                        #         supabase.table('underpayments').insert(underpayment_data).execute()
                        #         print("Underpayment detected", underpayment_data)
                        #     else:
                        #         print("No underpayment detected")
                        # except IndexError:
                        #     print("Error: List index out of range in detect_underpayments. Check the structure of cpt_modifiers.")
                        # except Exception as e:
                        #     print(f"An error occurred in underpayment detection: {str(e)}")
                current_start = current_end + timedelta(days=1)


                    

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
    amount_str = str(amount_str).replace('$', '').replace(',', '').strip()
    
    # Check for brackets indicating a negative amount
    if amount_str.startswith('(') and amount_str.endswith(')'):
        amount_str = '-' + amount_str[1:-1]  # Remove brackets and add a negative sign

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