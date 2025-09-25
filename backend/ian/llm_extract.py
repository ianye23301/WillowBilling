import os
import json
from openai import OpenAI
import supabase
import uuid  # Import the uuid library

# Set your OpenAI API key and Supabase credentials
client = OpenAI(api_key="***REMOVED***")
SUPABASE_URL = 'https://okqwyrhqmgeezvexlohm.supabase.co'
SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9rcXd5cmhxbWdlZXp2ZXhsb2htIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNDQwNDgzNywiZXhwIjoyMDM5OTgwODM3fQ.iR8iEqlP5mpUXpB7elJqM3PcQ0fIUP-fQrvTBq2i2QQ"


# Initialize Supabase client
supabase_client = supabase.create_client(SUPABASE_URL, SUPABASE_KEY)

def validate_json_structure(parsed_data):
    # Define required keys for claims and service lines
    required_claim_keys = [
        "claim_number", "total_billed", "total_paid", "claim_status", 
        "claim_control", "patient_name", "service_date", "payer_name", 
        "payment_date", "total_adjustment", "total_patient_responsibility"
    ]

    required_service_line_keys = [
        "procedure_code", "modifier_codes", "billed_amount", 
        "paid_amount", "adjusted_amount", "remark_codes", 
        "deductible_value", "copay_value", "coinsurance_value"
    ]

    # Validate claims
    for claim in parsed_data.get('claims', []):
        for key in required_claim_keys:
            if key not in claim:
                raise ValueError(f"Missing required claim key: {key}")

    # Validate service lines
    for service_line in parsed_data.get('service_lines', []):
        for key in required_service_line_keys:
            if key not in service_line:
                raise ValueError(f"Missing required service line key: {key}")

    print("Validation passed: All required keys are present.")

def upload_to_supabase(claims, service_lines):
    # Upload claims to 'ra' table
    for claim in claims:
        claim_insert = supabase_client.table('ra_llm').insert(claim).execute()
        print(f"Uploaded claim: {claim_insert.data}")

    # Upload service lines to 'ra_service_lines' table
    for service_line in service_lines:
        service_insert = supabase_client.table('ra_service_lines_llm').insert(service_line).execute()
        print(f"Uploaded service line: {service_insert.data}")

def parse_edi_remittance(edi_text):
    # This is the default and can be omitted

    # Define the prompt for GPT-4 to parse the EDI file into JSON format
    prompt = f"""
    Parse the following EDI 835 remittance advice into valid JSON format. The JSON should contain two arrays: 'claims' and 'service_lines'. 
    Each claim and service line object must follow the exact key names as specified below. 
    PLEASE PARSE THE ENTIRE EDI TO THE BEST OF YOUR ABILITY AND ONLY RETURN THE JSON. YOU CAN DO IT. YOU CAN DO IT. DO THE FULL THING. THE WHOLE THING.

    Claim Object (use these exact keys):
    - claim_number: (string)
    - total_billed: (float)
    - total_paid: (float)
    - claim_status: (string)
    - claim_control: (string)
    - patient_name: (string)
    - service_date: (number in YYYYMMDD format)
    - payer_name: (string)
    - payment_date: (number in YYYYMMDD format)
    - total_adjustment: (float)
    - total_patient_responsibility: (float)

    Service Line Object (use these exact keys):
    - procedure_code: (string)
    - modifier_codes: (an array of strings. Example: ["TC", "59"])
    - billed_amount: (float)
    - paid_amount: (float)
    - adjusted_amount: (float, calculated as billed - (paid + patient responsibility))
    - remark_codes: (an array of strings. Example: ["N990", "MA15"])
    - deductible_value: (float)
    - copay_value: (float)
    - coinsurance_value: (float)

    Ensure the JSON output uses these exact key names and is valid.
    EDI Text:
    {edi_text}
    """

    # Call GPT-4 API to parse the EDI text (simulation here as GPT-4 API would be used)
    response = client.chat.completions.create(
        model="gpt-4o",  # Specify the GPT-4 model
        messages=[
            {"role": "system", "content": "You are a helpful assistant for parsing EDI 835 files."},
            {"role": "user", "content": prompt}
        ],
        max_tokens=8192
    )

    # Return the response as a JSON string
    return response.choices[0].message.content

def process_edi_file(edi_text):
    parsed_output = parse_edi_remittance(edi_text)
    
    try:
        # Parse the JSON output
        parsed_data = json.loads(parsed_output)
    except json.JSONDecodeError as e:
        print(parsed_output)
        raise ValueError(f"Error parsing JSON: {e}")

    # Validate the JSON structure before processing
    validate_json_structure(parsed_data)

    # Prepare claims and service lines for upload
    claims = []
    service_lines = []
    
    for claim_data in parsed_data.get('claims', []):
        # Generate a unique UUID for each claim and its related service lines
        linker_uuid = str(uuid.uuid4())  
        
        claim = {
            "claim_number": claim_data.get("claim_number"),
            "total_billed": claim_data.get("total_billed"),
            "total_paid": claim_data.get("total_paid"),
            "claim_status": claim_data.get("claim_status"),
            "claim_control": claim_data.get("claim_control"),
            "patient_name": claim_data.get("patient_name"),
            "service_date": claim_data.get("service_date"),
            "payer_name": claim_data.get("payer_name"),
            "payment_date": claim_data.get("payment_date"),
            "total_adjustment": claim_data.get("total_adjustment"),
            "total_patient_responsibility": claim_data.get("total_patient_responsibility"),
            "linker": linker_uuid  # Assign generated UUID to the claim
        }
        claims.append(claim)

        # Link the service lines to the claim via the UUID
        for service_data in parsed_data.get('service_lines', []):
            service_line = {
                "linker": linker_uuid,  # Use the same UUID to link service lines to the claim
                "procedure_code": service_data.get("procedure_code"),
                "modifier_codes": service_data.get("modifier_codes", []),
                "billed_amount": service_data.get("billed_amount"),
                "paid_amount": service_data.get("paid_amount"),
                "adjusted_amount": service_data.get("adjusted_amount"),
                "remark_codes": service_data.get("remark_codes", []),
                "deductible_value": service_data.get("deductible_value"),
                "copay_value": service_data.get("copay_value"),
                "coinsurance_value": service_data.get("coinsurance_value")
            }
            service_lines.append(service_line)

    # Upload claims and service lines to Supabase
    upload_to_supabase(claims, service_lines)

def process_all_edi_files_in_directory(directory):
    # Loop through all the .txt files in the directory
    for filename in os.listdir(directory):
        if filename.endswith(".txt"):
            filepath = os.path.join(directory, filename)
            print(f"Processing file: {filepath}")
            
            # Read the content of the EDI file
            with open(filepath, 'r') as file:
                edi_text = file.read()
            
            # Process the EDI file and validate format
            try:
                process_edi_file(edi_text)
            except ValueError as e:
                print(f"Error processing {filename}: {e}")
                raise e  # Raise the error to break the loop

if __name__ == '__main__':
    edi_directory = "./RA"  # Specify the folder where the EDI .txt files are located
    
    # Try processing all the files, break loop if any error occurs
    try:
        process_all_edi_files_in_directory(edi_directory)
    except ValueError as error:
        print(f"Processing stopped due to error: {error}")
