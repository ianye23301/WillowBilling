import pyx12
from pyx12.x12file import X12Reader
import json
import os

class RemittanceAdviceParser:
    def __init__(self, x12reader):
        self.x12reader = x12reader
        self.current_remittance = {
            "payer": {},
            "payee": {},
            "transaction_date": "",
            "transaction_time": "",
            "payment_summary": {}
        }
        self.claims = []

    def parse(self):
        current_claim = None
        current_service = None
        for seg in self.x12reader:
            seg_id = seg.get_seg_id()
            
            if seg_id == "ISA":
                self.parse_header(seg)
            elif seg_id == "BPR":
                self.parse_payment_info(seg)
            elif seg_id == "N1":
                self.parse_entity(seg)
            elif seg_id == "CLP":
                if current_claim:
                    self.claims.append(current_claim)  # Save the previous claim
                current_claim = self.parse_claim(seg)
            elif seg_id == "SVC" and current_claim is not None:
                current_service = self.parse_service(seg)
                current_claim.setdefault("services", []).append(current_service)
            elif seg_id == "CAS" and current_service is not None:
                adjustment = self.parse_adjustment(seg)
                current_service.setdefault("adjustments", []).append(adjustment)
            elif seg_id == "LQ" and current_service is not None:
                remark = self.parse_remark(seg)
                current_service.setdefault("remarks", []).append(remark)

        if current_claim:
            self.claims.append(current_claim)  # Append the final claim

    def parse_header(self, seg):
        self.current_remittance["transaction_date"] = seg.get_value('ISA09')
        self.current_remittance["transaction_time"] = seg.get_value('ISA10')

    def parse_payment_info(self, seg):
        self.current_remittance["payment_summary"] = {
            "amount": seg.get_value('BPR02'),
            "method": seg.get_value('BPR04'),
            "trace_number": seg.get_value('BPR16')
        }

    def parse_entity(self, seg):
        entity_code = seg.get_value('N101')
        if entity_code == "PR":
            self.current_remittance["payer"]["name"] = seg.get_value('N102')
            self.current_remittance["payer"]["id"] = seg.get_value('N103')
        elif entity_code == "PE":
            self.current_remittance["payee"]["name"] = seg.get_value('N102')
            self.current_remittance["payee"]["id"] = seg.get_value('N103')

    def parse_claim(self, seg):
        claim = {
            "claim_id": seg.get_value('CLP01'),
            "status": seg.get_value('CLP02'),
            "billed_amount": seg.get_value('CLP03'),
            "paid_amount": seg.get_value('CLP04'),
            "payer_claim_control": seg.get_value('CLP07'),
            "services": [],
            "remittance": self.current_remittance.copy()  # Include the remittance info
        }
        return claim

    def parse_service(self, seg):
        service = {
            "procedure_code": seg.get_value('SVC01-2'),
            "billed_amount": seg.get_value('SVC02'),
            "paid_amount": seg.get_value('SVC03'),
            "adjustments": [],
            "remarks": []
        }
        return service

    def parse_adjustment(self, seg):
        adjustment = {
            "group_code": seg.get_value('CAS01'),
            "reason_code": seg.get_value('CAS02'),
            "adjustment_amount": seg.get_value('CAS03')
        }
        return adjustment

    def parse_remark(self, seg):
        remark = {
            "remark_code": seg.get_value('LQ02'),
        }
        return remark

    def get_claims(self):
        return self.claims


def parse_all_files_in_directory(directory):
    all_claims = []

    # Loop through all .txt files in the specified directory
    for filename in os.listdir(directory):
        if filename.endswith(".txt"):
            file_path = os.path.join(directory, filename)
            print(f"Processing file: {file_path}")

            # Open and parse the file
            with open(file_path, "r") as edi_file:
                x12reader = X12Reader(edi_file)
                parser = RemittanceAdviceParser(x12reader)
                parser.parse()
                claims = parser.get_claims()
                all_claims.extend(claims)  # Append claims to the list

    # Save all claims as a list of JSON objects
    with open("claims_remittance_advices.json", "w") as json_file:
        json.dump(all_claims, json_file, indent=4)

    print(f"All claims saved to claims_remittance_advices.json")


# Specify the folder containing the remittance advice files
RA_FOLDER_PATH = "./RA"

# Parse all files in the folder
parse_all_files_in_directory(RA_FOLDER_PATH)
