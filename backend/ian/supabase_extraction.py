import pyx12
from pyx12.x12file import X12Reader
import json
import os
import supabase
import uuid
import time
import httpx

# Max retry attempts
MAX_RETRIES = 3
RETRY_DELAY = 2  # seconds

# Function to create the Supabase client
def create_supabase_client():
    url = "https://okqwyrhqmgeezvexlohm.supabase.co"
    key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9rcXd5cmhxbWdlZXp2ZXhsb2htIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNDQwNDgzNywiZXhwIjoyMDM5OTgwODM3fQ.iR8iEqlP5mpUXpB7elJqM3PcQ0fIUP-fQrvTBq2i2QQ"
    return supabase.create_client(url, key)


class RemittanceAdviceParser:
    def __init__(self, x12reader):
        self.x12reader = x12reader
        self.current_remittance = {
            "payer": {},
            "payee": {},
            "payment_summary": {}
        }
        self.claims = []
        self.current_service = None
        self.claim_service_date = None
        self.current_id = None
        self.current_name = None

    def parse(self):
        current_claim = None
        for seg in self.x12reader:
            seg_id = seg.get_seg_id()

            if seg_id == "ISA":
                self.parse_header(seg)
            elif seg_id == "BPR":
                self.parse_payment_info(seg)
            elif seg_id == "DTM":
                self.parse_dtm(seg)
            elif seg_id == "N1":
                self.parse_entity(seg)
            elif seg_id == "NM1":
                self.parse_patient_or_insured(seg)
            elif seg_id == "CLP":
                if current_claim:
                    # Save previous claim
                    current_claim['service_date'] = self.claim_service_date
                    current_claim['patient_id'] = self.current_id
                    current_claim['patient_name'] = self.current_name
                    self.claims.append(current_claim)
                
                # Reset for new claim
                current_claim = self.parse_claim(seg)
                self.reset_service_data()  # Reset service date and IDs for the new claim

            elif seg_id == "SVC" and current_claim is not None:
                self.current_service = self.parse_service(seg)
                current_claim.setdefault("services", []).append(self.current_service)
            elif seg_id == "CAS" and self.current_service is not None:
                adjustment = self.parse_adjustment(seg)
                self.current_service.setdefault("adjustments", []).append(adjustment)
                self.update_patient_responsibility(self.current_service, adjustment)
                self.update_claim_totals(current_claim, adjustment)
            elif seg_id == "LQ" and self.current_service is not None:
                remark = self.parse_remark(seg)
                self.current_service.setdefault("remarks", []).append(remark)

        if current_claim:
            # Final claim at the end of parsing
            current_claim['service_date'] = self.claim_service_date
            current_claim['patient_id'] = self.current_id
            current_claim['patient_name'] = self.current_name
            self.claims.append(current_claim)

    def reset_service_data(self):
        self.claim_service_date = None
        self.current_id = None
        self.current_name = None

    def parse_patient_or_insured(self, seg):
        qualifier = seg.get_value('NM101')
        if qualifier == 'IL':  # Insured (policyholder)
            self.current_id = seg.get_value('NM109')
        elif qualifier == 'QC':  # Patient
            self.current_id = seg.get_value('NM109')
            patient_last_name = seg.get_value('NM103')
            patient_first_name = seg.get_value('NM104')
            patient_middle_name = seg.get_value('NM105')  # Optional
            patient_name = f"{patient_first_name} {patient_middle_name} {patient_last_name}".strip()
            self.current_name = patient_name
        elif qualifier == '74':  # Corrected patient ID
            corrected_id = seg.get_value('NM109')
            if corrected_id:  # Use corrected ID if present
                self.current_id = corrected_id

    def parse_header(self, seg):
        pass  # ISA header parsing not required

    def parse_payment_info(self, seg):
        self.current_remittance["payment_summary"] = {
            "amount": seg.get_value('BPR02'),
            "method": seg.get_value('BPR04'),
            "trace_number": seg.get_value('BPR16')
        }

    def parse_dtm(self, seg):
        dtm_code = seg.get_value('DTM01')
        service_date = seg.get_value('DTM02')

        # Prioritize service dates based on DTM codes
        if dtm_code == '150':  # Start Date of Service (highest priority)
            self.claim_service_date = service_date  # Always overwrite with 150
        elif dtm_code == '472' and not self.claim_service_date:  # Fallback if 150 is missing
            self.claim_service_date = service_date
        elif dtm_code == '232' and not self.claim_service_date:  # Fallback if both 150 and 472 are missing
            self.claim_service_date = service_date
        elif dtm_code == '233' and not self.claim_service_date:  # Fallback if no other service date
            self.claim_service_date = service_date
        elif dtm_code == '151' and not self.claim_service_date:  # Another fallback to End Date of Service
            self.claim_service_date = service_date

    def parse_entity(self, seg):
        entity_code = seg.get_value('N101')
        if entity_code == "PR":
            self.current_remittance["payer"]["name"] = seg.get_value('N102')
            self.current_remittance["payer"]["id"] = seg.get_value('N103')
        elif entity_code == "PE":
            self.current_remittance["payee"]["name"] = seg.get_value('N102')
            self.current_remittance["payee"]["id"] = seg.get_value('N103')

    def parse_claim(self, seg):
        return {
            "claim_id": seg.get_value('CLP01'),
            "status": seg.get_value('CLP02'),
            "billed_amount": float(seg.get_value('CLP03')),
            "paid_amount": float(seg.get_value('CLP04')),
            "payer_claim_control": seg.get_value('CLP07'),
            "services": [],
            "remittance": self.current_remittance.copy(),
            "total_adjustment": 0.0,
            "patient_responsibility": 0.0
        }

    def parse_service(self, seg):
        modifiers = [seg.get_value(f'SVC01-{i}') for i in range(3, 6) if seg.get_value(f'SVC01-{i}')]
        return {
            "procedure_code": seg.get_value('SVC01-2'),
            "code_type": seg.get_value('SVC01-1'),
            "modifiers": modifiers,
            "billed_amount": float(seg.get_value('SVC02')),
            "paid_amount": float(seg.get_value('SVC03')),
            "adjustments": [],
            "remarks": [],
            "service_date": self.claim_service_date,
            "patient_responsibility": {
                "deductible": 0.0,
                "copay": 0.0,
                "coinsurance": 0.0,
                "total_pr": 0.0
            }
        }

    def parse_adjustment(self, seg):
        return {
            "group_code": seg.get_value('CAS01'),
            "reason_code": seg.get_value('CAS02'),
            "adjustment_amount": float(seg.get_value('CAS03'))
        }

    def update_patient_responsibility(self, service, adjustment):
        if adjustment["group_code"] == "PR":
            responsibility_type = {
                "1": "deductible",
                "2": "coinsurance",
                "3": "copay"
            }.get(adjustment["reason_code"], None)

            if responsibility_type:
                service["patient_responsibility"][responsibility_type] += adjustment["adjustment_amount"]

            service["patient_responsibility"]["total_pr"] += adjustment["adjustment_amount"]

    def update_claim_totals(self, claim, adjustment):
        claim["total_adjustment"] += adjustment["adjustment_amount"]
        if adjustment["group_code"] == "PR":
            claim["patient_responsibility"] += adjustment["adjustment_amount"]

    def parse_remark(self, seg):
        return {"remark_code": seg.get_value('LQ02')}

    def get_claims(self):
        return self.claims


def insert_with_retry(table, data, retries=MAX_RETRIES):
    attempt = 0
    while attempt < retries:
        try:
            supabase_client = create_supabase_client()
            supabase_client.table(table).insert(data).execute()
            return True
        except (httpx.RequestError, httpx.RemoteProtocolError) as e:
            print(f"Error inserting into table {table}: {e}. Retrying... {attempt + 1}/{retries}")
            attempt += 1
            time.sleep(RETRY_DELAY)
        except Exception as e:
            print(f"Unhandled exception while inserting into table {table}: {e}")
            print(data)
            return False


def insert_claim_and_service_lines(claim):
    supabase_client = create_supabase_client()
    
    # Check if the claim already exists in the "ra" table
    existing_claim = supabase_client.table("ra_duplicate").select("*") \
        .eq("payer_claim_control", claim['payer_claim_control']) \
        .eq("claim_id", claim['claim_id']) \
        .eq("paid_amount", claim['paid_amount']) \
        .eq("billed_amount", claim['billed_amount']) \
        .eq("patient_name", claim["patient_name"]) \
        .eq("service_date", claim["service_date"]) \
        .eq("trace_number", claim['remittance']['payment_summary']['trace_number']) \
        .eq("status", claim['status']).execute()

    # Only proceed with the insertion if the claim is unique
    if not existing_claim.data:
        # Insert the claim into the "ra" table
        linker = str(uuid.uuid4())
        remits_insert = {
            "claim_id": claim['claim_id'],
            "status": int(claim['status']),
            "billed_amount": claim['billed_amount'],
            "paid_amount": claim['paid_amount'],
            "payer_claim_control": claim['payer_claim_control'],
            "payer_id": claim['remittance']['payer']['id'],
            "payer_name": claim['remittance']['payer']['name'],
            "payee_id": claim['remittance']['payee']['id'],
            "patient_name": claim["patient_name"],
            "payment_method": claim['remittance']['payment_summary']['method'],
            "trace_number": claim['remittance']['payment_summary']['trace_number'],
            "service_date": claim['service_date'],
            "patient_id": claim['patient_id'],  # Insert the Patient ID (MR number)
            "linker": linker,
            "total_adjustment": claim['total_adjustment'],  # Total adjustment at claim level
            "patient_responsibility": claim['patient_responsibility']  # Total patient responsibility
        }

        insert_status = insert_with_retry("ra_duplicate", remits_insert)
        if not insert_status:
            return False

        # Now insert service lines since the claim is unique
        for service in claim['services']:
            service_line_insert = {
                "payer_claim_control": claim['payer_claim_control'],
                "claim_id": claim['claim_id'],
                "procedure_code": service['procedure_code'],
                "code_type": service['code_type'],
                "modifiers": service['modifiers'],
                "billed_amount": service['billed_amount'],
                "paid_amount": service['paid_amount'],
                "adjustments": service['adjustments'],
                "remarks": service['remarks'],
                "payer_name": claim['remittance']['payer']['name'],
                "service_date": service['service_date'],
                "deductible": service['patient_responsibility']['deductible'],
                "copay": service['patient_responsibility']['copay'],
                "coinsurance": service['patient_responsibility']['coinsurance'],
                "total_pr": service['patient_responsibility']['total_pr'],
                "linker": linker,  # Use the same linker UUID,
                "trace_number": claim['remittance']['payment_summary']['trace_number']
            }

            insert_status = insert_with_retry("ra_service_lines_duplicate", service_line_insert)
            if not insert_status:
                return False
    else:
        print(f"Duplicate claim detected: {claim['claim_id']}, skipping service lines.")

    return True


def parse_all_files_in_directory(directory):
    for filename in sorted(os.listdir(directory)):
        if filename.endswith(".txt"):
            file_path = os.path.join(directory, filename)
            print(f"Processing file: {file_path}")
            
            with open(file_path, "r") as edi_file:
                x12reader = X12Reader(edi_file)
                parser = RemittanceAdviceParser(x12reader)
                parser.parse()
                claims = parser.get_claims()

                # Insert each claim and its service lines into Supabase
                for claim in claims:
                    status = insert_claim_and_service_lines(claim)
                    if not status:
                        print(f"Error inserting claim: {claim['claim_id']}")
                        return


# Specify the folder containing the remittance advice files
RA_FOLDER_PATH = "./RA"

# Parse all files in the folder and insert into Supabase
parse_all_files_in_directory(RA_FOLDER_PATH)
