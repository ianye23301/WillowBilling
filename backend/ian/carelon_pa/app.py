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
from openai import OpenAI
import re 
from dotenv import load_dotenv

app = FastAPI()
load_dotenv()
client = OpenAI()


USERNAME = "support@seewillow.com"
PASSWORD = "Lawrence@1"

otp_event = asyncio.Event()
otp_value = None




@app.post("/auth/zapier-webhook")
async def process_auth(request: Request):
    global otp_value
    formData = await request.form()
    body = formData.get("body")
#     text = body["body"]
    match = re.search(r"Enter the code: (\d+)", body)

# Check if the pattern was found
    if match:
        code = match.group(1)
        otp_value = code
        print("Found code:", code)
    else:
        otp_value = None
        print("No OTP found in the message")
        print("Code not found.")

    if otp_value:
        otp_event.set()  # Signal that the OTP has been received
    
    resp = MessagingResponse()
    resp.message("OTP received, thank you!")
    return str(resp)



mockData = {
    "firstName": "Cole",
    "lastName": "Pombo",
    "dob": "05/17/2013",
    "dos": "11/5/2024",
    "id": "ILY690W13978",
    "serviceType": "RbCardiovascular",
    "phone": "(408)561-7202",
    "providerFirstName": "ANDREW",
    "providerLastName": "MAXWELL",
    "providerAddress": "5933 CORONADO LN",
    "providerFax": "925-397-2193",
    "facilityNPI": "1598977670",
    "cpt": ["93306"],
    "icd": ["Z87.74"],
    "pastChart": """
    CC: Cole is a 11 year old male who is being evaluated for total anamolous pulmonary venous return status-post surgical repair .  
    HPI: 
    Cole returns for a follow-up visit. He is accompanied by his mother.   He was last seen in my clinic approximately 3 months ago.   He is here today to undergo  exercise stress testing along with pulmonary function testing.   He has had no new events since last visit.  He does not have any complaints referable to the cardiovascular system.  The family history is unremarkable.  Medical history pertinent to the present issue is unremarkable.  He is not currently on any medications.  Cole is felt to be energetic and does not fatigue easily in the ambulatory setting.  He is involved in various physical activities (see social history for more details)..  His diet was reviewed in detail and found to be a generally healthy diet.  
    ROS: 
    CONSTITUTIONAL:  Negative for failure to thrive, fatigue and weight change.  EYES:  Negative. E/N/T:  Negative.  
    CARDIOVASCULAR:  Negative for shortness of breath, sweating with minor activity, chest discomfort, dizziness, syncope, palpitations, "racing heart", excessive fatigue and orthopnea.  
    RESPIRATORY: Negative, GASTROINTESTINAL:  Negative
    GENITOURINARY: Negative, MUSCULOSKELETAL:  Negative 
    INTEGUMENTARY: Negative, NEUROLOGICAL:  Negative 
    HEMATOLOGIC/LYMPHATIC: Negative, ENDOCRINE:  Negative 
    ALLERGIC/IMMUNOLOGIC: Negative, PSYCHIATRIC:  Negative 

    Past Medical History / Family History / Social History: 

    Past Medical History: 
    Unremarkable 

    Surgical History: 

    Recent procedures include ASD closure.  

    Family History: 

    Paternal grandfather: type 2 diabetes 

    Social History: 
    Parents' Marital Status: Divorced. The parents have joint custody and he alternates between their homes.  He is currently in Grade School ( Apricot Elementary School; 5th grade ).  He participates in school sports team ( Jiu Jitsu ).  Hobbies and recreational interests include sports and video games.  

    Current Problems: 
    Personal history of (corrected) congenital malformations of heart and circulatory system
    Dizziness and giddines
    """
}


async def select_option(options, question_text, patientObject):
    """
    Send the question and options to OpenAI to select the correct answer.
    """
    prompt = f"Given the following patient record:\n{patientObject["pastChart"]}\n\nChoose the best answer to the question: '{question_text}' from these options:\n{', '.join(options)}. MAKE SURE YOU RETURN THE FULL TEXT FOR THE OPTION AS-IS WITHOUT FORMATTING. DON'T ADD ANY WORDS OR CHARACTERS. RETURN THE TEXT OF THE OPTION ONLY. RETURN THE TEXT OF THE OPTION ONLY. ALSO, PLEASE NEVER SELECT UNKNOWN IF POSSIBLE."
    completion = client.chat.completions.create(
    model="gpt-3.5-turbo",
    messages=[
            {"role": "system", "content": "You are a medical assistant helping to select clinical scenarios."},
            {"role": "user", "content": prompt}
        ]
    )
    chosen_caption = completion.choices[0].message.content.strip()
    print("options: ", options)
    print("question: ", question_text)
    print("chosen: ", chosen_caption)
    return chosen_caption

async def answer_clinical_scenario(driver, patientObject):
    # element = WebDriverWait(driver, 10).until(
    #     EC.presence_of_element_located((By.ID, "selectPathwayOption(pathwayOption)__1__link"))
    #     )
    # element.click()

    time.sleep(2)
    ul_element = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.XPATH, "//h5[contains(text(), 'Clinical Scenario')]/following-sibling::ul"))
        )
    captions = []
    time.sleep(2)
    list_items = ul_element.find_elements(By.XPATH, ".//li/a")
    for item in list_items:
        captions.append(item.text)
    question_text = "What is the worst possible clinical scenario justified by the medical record?"
    chosen_caption = await select_option(captions, question_text, patientObject)
    for item in list_items:
        if chosen_caption.lower() in item.text.lower():
            item.click()
            break
    

async def answer_clinical_questions(driver, patientObject):
    # Loop until the concluding message appears
    # first_element = WebDriverWait(driver, 10).until(
    #     EC.presence_of_element_located((By.XPATH, "//label[@caption='Follow up of established congenital heart disease']")
    # ))
    # first_element.click()
    # time.sleep(2)

    # second_element = WebDriverWait(driver, 10).until(
    #     EC.presence_of_element_located((By.XPATH, "//label[contains(@class, 'app-radio') and @caption='No']")
    # ))
    # second_element.click()
    # time.sleep(5)
    # final_button = WebDriverWait(driver, 10).until(
    #     EC.presence_of_element_located((By.ID, "questionsForm__submitAnswers()__button")
    # ))
    # final_button.click()
    # time.sleep(5)

    while True:
        wait = WebDriverWait(driver, 10)
        questions = wait.until(
            EC.presence_of_all_elements_located((By.CLASS_NAME, "question-title"))
        )
        
        # Get the last question
        last_question = questions[-1]
        
        # Get the question title (removing any leading/trailing whitespace)
        question_title = last_question.find_element(
            By.CSS_SELECTOR, 
            "span.caption"
        ).text.strip()
        
        # Get all radio options for the last question
        # The radio options are siblings of the question-title div
        radio_options = last_question.find_element(
            By.XPATH, 
            "./following-sibling::div[@class='ng-scope']"
        ).find_elements(
            By.CSS_SELECTOR, 
            "label.app-radio span.control-caption"
        )
        
        # Extract the text from each option
        options = [option.text.strip() for option in radio_options]
        # Get the best answer from OpenAI
        chosen_option_text = await select_option(options, question_title, patientObject)
        
        # Click on the selected answer
        for option_element in radio_options:
            if chosen_option_text.lower() in option_element.text.strip().lower():
                option_element.click()
                break

            # Wait a bit for the next question to load
            time.sleep(1)
        
        try:
            WebDriverWait(driver, 5).until(
                     EC.presence_of_element_located((By.CSS_SELECTOR, 'div[ng-if="CaseResponse.selectedExam.stopAssetPreviouslyReceived"]'
            ))
            )
            print("All questions answered.")
            break
        except:
            print("Waiting for the next question to load...")
            continue

async def findPatient(driver, patientObject):
    time.sleep(2)
    firstNameInput = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, "asPrimary_ctl00_TxbFirstName"))
        )
    lastNameInput = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, "asPrimary_ctl00_TxbLastName"))
        )
    dobInput = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "asPrimary_ctl00_TxbDateOfBirth"))
    )
    dosInput = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "asPrimary_ctl00_txtDateOfService"))
    )
    idInput = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "asPrimary_ctl00_TxbMemberNumber"))
    )
    firstNameInput.send_keys(patientObject["firstName"])
    lastNameInput.send_keys(patientObject["lastName"])
    dobInput.send_keys(patientObject["dob"])
    dosInput.send_keys(patientObject["dos"])
    idInput.send_keys(patientObject["id"])

    findMemberButton = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "asPrimary_ctl00_BtnSearch"))
    )
    findMemberButton.click()
    try: 
        errorMessage = driver.find_element(By.ID, "asPrimary_ctl00_lblErrMsg")
        return False
    except:
        time.sleep(3)
        return True


async def needsPriorAuth(driver, patientObject):
    correctElement = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, patientObject["serviceType"]))
    )
    try:
    # Try to find the ancestor element with the specified class
        parent = correctElement.find_element(By.XPATH, "./ancestor::div[contains(@class, 'col-lg-3 disabledcls')]")
        if parent:
            return {"status": False, "accepted": False}
    except:
        correctElement.click()
        phone_input = driver.find_element(By.ID, "txbPhone")
        phone_value = phone_input.get_attribute("value")
        if phone_value != patientObject["phone"]:
            return {"status": True, "accepted": False}
        submitButton = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, "cmdContinue"))
        )    
        submitButton.click()
        return {"status": True, "accepted": True}

async def getToAuthForm(driver, patientObject):
    existingDOS = WebDriverWait(driver, 10).until(
    EC.presence_of_all_elements_located((By.XPATH, "//tbody/tr/td[3]/span"))
    )
    date_found = any(date_element.text == patientObject["dos"] for date_element in existingDOS)
    if date_found:
        return
    next_button = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "asPrimary_ctl00_cmdNext"))
    )
    next_button.click()
    providerFirstName = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "asSearch_ctl00_tbFirstName"))
    )
    providerLastName = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "asSearch_ctl00_tbLastName"))
    )
    
    searchButton = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "asSearch_ctl00_btnSearch"))
    )
    providerFirstName.send_keys(patientObject["providerFirstName"])
    providerLastName.send_keys(patientObject["providerLastName"])
    searchButton.click()
    rows = WebDriverWait(driver, 10).until(
        EC.presence_of_all_elements_located((By.XPATH, "//tbody/tr[contains(@class, 'datagridrow') or contains(@class, 'datagridaltrow')]"))
    )

    for row in rows:
        # Locate the address cell within the row
        address_cell = row.find_element(By.XPATH, ".//span[contains(@id, '_lblAddress')]")
        
        # Check if the address matches the target address
        if address_cell.text == patientObject["providerAddress"]:
            # Locate and click the <a> tag in the same row
            link = row.find_element(By.XPATH, ".//a[contains(@id, '_lnkBtnName')]")
            link.click()
            faxInput = WebDriverWait(driver, 10).until(
                EC.presence_of_element_located((By.ID, "asPrimary_ctl00_txbFax"))
            )
            faxInput.send_keys(patientObject["providerFax"])
            saveButton = WebDriverWait(driver, 10).until(
                EC.presence_of_element_located((By.ID, "save"))
            )
            saveButton.click()
            break

    # enter cpt codes
    for code in patientObject["cpt"]:
        code_input = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "examSelection.cptCode__formControl"))
        )
        code_input.send_keys(code)
        search_action = driver.find_element(By.ID, "searchAction()__link")
        search_action.click()
        time.sleep(2)
        add_button = driver.find_element(By.ID, "addExam()__button")
        add_button.click()
        time.sleep(2)
    get_form_button = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "applyPostClaimsForm__next()__button"))
        )
    time.sleep(2)
    get_form_button.click()

    return

async def getPriorAuth(driver, patientObject):
    code_input = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "term__formControl"))
    )
    code_input.send_keys(patientObject["icd"])
    search_icd = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "findMatchingDiagnosesValidation()__button"))
    )
    search_icd.click()
    dropdown = WebDriverWait(driver, 10).until(
        EC.visibility_of_element_located((By.CSS_SELECTOR, ".control-dropdown"))
    )
    # Find the first list item within the dropdown
    first_list_item = dropdown.find_element(By.XPATH, ".//li[1]/a[@ng-click='select()']")

    # Click the first list item to trigger the event
    first_list_item.click()
    time.sleep(3)
    await answer_clinical_scenario(driver, patientObject)
    await answer_clinical_questions(driver, patientObject)
    final_button =  WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "questionsForm__submitAnswers()__button"))
    )
    final_button.click()
    time.sleep(4)
    doneWithExamButton = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, "doneWithExam()__button"))
        )
    doneWithExamButton.click()
    next_button =  WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "next()__button"))
    )
    next_button.click()
    time.sleep(2)

    find_facility_button = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "asSearch_ctl00_lbProviderSearchAdvanced"))
    )
    find_facility_button.click()
    time.sleep(2)
    await findFacility(driver, patientObject)
    time.sleep(2)
    submit_button = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "asPrimary_ctl00_cmdSubmitRequest"))
    )
    # submit_button.click()
    time.sleep(2)
        


async def findFacility(driver, patientObject): 
    npiInput = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, "asSearch_ctl00_tbNPI"))
        )
    npiInput.send_keys(patientObject["facilityNPI"])
    searchButton = WebDriverWait(driver, 10).until(
                EC.presence_of_element_located((By.ID, "asSearch_ctl00_btnSearch"))
            )
    searchButton.click()
    time.sleep(2)

    correctFacility =  WebDriverWait(driver, 10).until(
                EC.presence_of_element_located((By.ID, "asPrimary_ctl00_gvSearchProviders_ctl02_cmdSelectFacility1"))
            )
    correctFacility.click()
    time.sleep(2)

    continueButton =  WebDriverWait(driver, 10).until(
                EC.presence_of_element_located((By.ID, "asPrimary_ctl00_btnContinue"))
            )
    continueButton.click()
    time.sleep(2)


@app.post("/login-whead")
async def login_whead(driver):
    global otp_value

    try:
        url = "https://www.providerportal.com/"
        driver.get(url)
        print(f"Page title: {driver.title}")

        username_field = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, "asPrimary_ctl00_txtLoginId"))
        )

        username_field.send_keys(USERNAME)
        print("Information entered into login fields")

        login_button = WebDriverWait(driver, 10).until(
            EC.element_to_be_clickable((By.ID, "asPrimary_ctl00_btnLookup"))
        )
        login_button.click()
        print("Login button clicked")

        continue_button = WebDriverWait(driver, 20).until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, 'input.button.button-primary[type="submit"][value="Next"]'))
        )
        continue_button.click()

        
        password_field = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, "input60"))
        )
        password_field.send_keys(PASSWORD)
        time.sleep(2)
        continue_button = WebDriverWait(driver, 20).until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, 'input.button.button-primary[type="submit"][value="Login"]'))
        )
        continue_button.click()
        time.sleep(3)
        mfa = WebDriverWait(driver, 20).until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, 'input.button.button-primary[type="submit"][value="Send Email"]'))
        )
        mfa.click()

        # # Wait for the OTP to be received (max 60 seconds)
        try:
            await asyncio.wait_for(otp_event.wait(), timeout=300)
            otp = otp_value
            print("OTP received: ", otp)

            # Wait for the AuthCode input field to be present
            auth_code_field = WebDriverWait(driver, 10).until(
                EC.presence_of_element_located((By.ID, "input103"))
            )
            auth_code_field.send_keys(otp)
            time.sleep(2)

            # reset the otp code
            otp = None
        #     # Wait for the verify button to be clickable
            
            time.sleep(3)

            confirm_button = WebDriverWait(driver, 10).until(
                EC.element_to_be_clickable((By.CSS_SELECTOR, 'input.button.button-primary[type="submit"][value="Verify Code'))
            )
            confirm_button.click()
            print("Logged in successfully")

            time.sleep(2)
            agree_button = WebDriverWait(driver,10).until(
                EC.element_to_be_clickable((By.ID, "asPrimary_ctl00_cmdAgreeContinue"))
            )
            agree_button.click()
            time.sleep(3)
        #     # time.sleep(100000000)   
        #     return {"status": "success", "message": "Logged in and navigated to Claim Status page"}
        except asyncio.TimeoutError:
            return {"status": "error", "message": "Timeout waiting for OTP"}

    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        return
        

@app.post("/run")
async def run():
    chrome_options = Options()
    # chrome_options.add_argument("--headless")
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    chrome_options.add_argument("--window-size=1920,1080")
    service = Service(ChromeDriverManager().install())
    patientObject = mockData
    driver = webdriver.Chrome(service=service, options=chrome_options)
    await login_whead(driver)
    patientExists = await findPatient(driver, patientObject)
    if patientExists:
        priorAuthStatus = await needsPriorAuth(driver, mockData)
        if not priorAuthStatus["status"]:
            return
        await getToAuthForm(driver, mockData)
        await getPriorAuth(driver, mockData)
    

def test():
    completion = client.chat.completions.create(
    model="gpt-4o",
    messages=[
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "Hello!"}
    ]
    )

    print(completion.choices[0].message)
    return
        

    

if __name__ == "__main__":
    uvicorn.run("app:app", host='0.0.0.0', port=8000, reload=True)