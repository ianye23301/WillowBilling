import csv
from supabase import create_client, Client
from typing import Dict, Any, List
from datetime import datetime, timedelta
import time
import json
import os
import concurrent.futures
from tqdm import tqdm
import pandas as pd
import uuid
import dotenv

dotenv.load_dotenv()

class FeeScheduleProcessor:
    """
    A class to process fee schedules for a given payer.

    Currently, fee schedule created by taking all cpt modifier combinations and then
    finding the highest paid amount for each combination. All for one payer.
    """
    def __init__(self, supabase_client, table_name, service_line_table_name, payer_name, payer_group_name):
        self.supabase = supabase_client
        self.table_name = table_name
        self.service_line_table_name = service_line_table_name
        self.payer_name = payer_name
        self.payer_group_name = payer_group_name

    def cpt_pull(self, payer_name):
        """
        Pulling RAs from supabase, putting them into a lifecycle hash
        """
        # print("Fetching initial data...")
        response = self.supabase.table(self.table_name).select("linker, patient_name, patient_responsibility, service_date, paid_amount, transaction_date, status").eq('payer_name', payer_name).execute()
        ra_list = []
        linker_set = set()
        for claim in response.data:
            if(claim['paid_amount'] == 0 and claim['patient_responsibility'] > 0):
                continue
            elif(claim['patient_responsibility'] >= claim['paid_amount']):
                ra_info = {
                    'linker': claim['linker'],
                    'patient_name': claim['patient_name'],
                    'service_date': claim['service_date'],
                    'paid_amount': claim['patient_responsibility'],
                    'transaction_date': claim['transaction_date'],
                    'status': claim['status']
                }
            else:
                ra_info = {
                    'linker': claim['linker'],
                    'patient_name': claim['patient_name'],
                    'service_date': claim['service_date'],
                    'paid_amount': claim['paid_amount'] + claim['patient_responsibility'],
                    'transaction_date': claim['transaction_date'],
                    'status': claim['status']
                }
            ra_list.append(ra_info)
            linker_set.add(claim['linker'])
        
        batch_size = 100
        all_lines = []
        # print("Fetching service lines in batches...")
        linker_list = list(linker_set)
        total_batches = (len(linker_list) + batch_size - 1) // batch_size
        for i in range(0, len(linker_list), batch_size):
            batch_linkers = linker_list[i:i+batch_size]
            response = self.supabase.table(self.service_line_table_name)\
                .select('linker, procedure_code, modifiers')\
                .in_('linker', batch_linkers)\
                .execute()
            all_lines.extend(response.data)
        
        linker_to_cpt = {}
        for line in all_lines:
            linker = line['linker']
            if linker not in linker_to_cpt:
                linker_to_cpt[linker] = []
            linker_to_cpt[linker].append([line['procedure_code'], line['modifiers']])
        
        pre_lifecycle_list = []
        # print("Building pre_lifecycle_list...")
        for ra in ra_list:
            cpt_list = linker_to_cpt.get(ra['linker'], [])
            pre_lifecycle_list.append({
                'linker': ra['linker'],
                'patient_name': ra['patient_name'],
                'service_date': ra['service_date'],
                'paid_amount': ra['paid_amount'],
                'cpt_list': cpt_list,
                'transaction_date': ra['transaction_date'],
                'status': ra['status']
            })
        
        lifecycle_hash_before_max = {}
        overlap_count = 0
        # print("Building lifecycle_hash...")
        for ra in pre_lifecycle_list:
            lifecycle_key = f"{ra['service_date']}-{ra['patient_name']}"
            if lifecycle_key not in lifecycle_hash_before_max:
                lifecycle_hash_before_max[lifecycle_key] = [{
                    'service_date': ra['service_date'],
                    'patient_name': ra['patient_name'],
                    'cpt_modifiers': ra['cpt_list'],
                    'paid_amount': ra['paid_amount'],
                    'linker': ra['linker'],
                    'transaction_date': ra['transaction_date'],
                    'status': ra['status']
                }]
            else:
                lifecycle_hash_before_max[lifecycle_key].append({
                    'service_date': ra['service_date'],
                    'patient_name': ra['patient_name'],
                    'cpt_modifiers': ra['cpt_list'],
                    'paid_amount': ra['paid_amount'],
                    'linker': ra['linker'],
                    'transaction_date': ra['transaction_date'],
                    'status': ra['status']
                })

        lifecycle_hash = {}
        for key, value in lifecycle_hash_before_max.items():
            # Get the most recent transaction date first
            most_recent_date = max(entry['transaction_date'] for entry in value)
            
            # Get all entries from the most recent date
            most_recent_entries = [entry for entry in value 
                                 if entry['transaction_date'] == most_recent_date]
            
            # Check if there's a mix of status 1 and 22 on the most recent date
            statuses = {entry['status'] for entry in most_recent_entries}
            if 1 in statuses and 22 in statuses:
                continue  # Skip this entry if there's a mix of status 1 and 22
            
            # Filter for valid entries (status=1) from the most recent date
            valid_entries = [entry for entry in most_recent_entries 
                           if entry['status'] == 1]
            
            if valid_entries:  # Only proceed if there are valid entries
                most_recent_entry = valid_entries[0]
                lifecycle_hash[key] = {
                    'service_date': most_recent_entry['service_date'],
                    'patient_name': most_recent_entry['patient_name'],
                    'cpt_modifiers': most_recent_entry['cpt_modifiers'],
                    'paid_amount': most_recent_entry['paid_amount'],
                    'linker': most_recent_entry['linker'],
                    'transaction_date': most_recent_entry['transaction_date']
                }

        # print(f"OVERLAP COUNT: {overlap_count}")
        # print(f"Unique lifecycle entries: {len(lifecycle_hash)}")
        # print("Sample lifecycle entries:")
        # print(list(lifecycle_hash.values())[:5])
        
        return lifecycle_hash

    def create_fee_schedules(self, payer_name):
        """
        Creates a soft fee schedule from the lifecycle hash.
        """
        lifecycle_hash = self.cpt_pull(payer_name)
        result = {}
        repear_counter = 0
        variance_counter = 0

        for key, value in lifecycle_hash.items():
            cpt_modifiers = value['cpt_modifiers']  

            cpt_modifiers_set = frozenset(
                (cpt_code, frozenset(modifiers))
                for cpt_code, modifiers in cpt_modifiers
            )

            if cpt_modifiers_set not in result:
                result[cpt_modifiers_set] = value
            else:
                repear_counter += 1
                if value['paid_amount'] > result[cpt_modifiers_set]['paid_amount']:
                    variance_counter += 1
                    result[cpt_modifiers_set] = value


        for entry in result.values():
            key = f"{entry['service_date']}-{entry['patient_name']}"
            final_result[key] = entry

        return result

    def _soft_fee_schedule(self, lifecycle_hash):
        """
        Creates a fee schedule from the lifecycle hash. Finds the highest paid amount for each cpt modifier combination.
        """
        result = {}

        repear_counter = 0
        variance_counter = 0

        for key, value in lifecycle_hash.items():
            cpt_modifiers = value['cpt_modifiers']

            cpt_modifiers_set = frozenset(
                (cpt_code, frozenset(modifiers))
                for cpt_code, modifiers in cpt_modifiers
            )

            if cpt_modifiers_set not in result:
                result[cpt_modifiers_set] = value
            else:
                repear_counter += 1
                if value['paid_amount'] > result[cpt_modifiers_set]['paid_amount']:
                    variance_counter += 1
                    result[cpt_modifiers_set] = value

        final_result = {}

        for entry in result.values():
            key = f"{entry['service_date']}-{entry['patient_name']}"
            final_result[key] = entry

        # print("Soft fee schedule created")
        # print(f"Repeats: {repear_counter}")
        # print(f"Variance: {variance_counter}")
        return final_result

    def _check_for_repeats(self, soft_fee_schedule):
        """
        Checks for repeated CPT-modifier combinations in the fee schedule.
        """
        cpt_modifier_hash = {}
        repeats = {}

        for key, entry in soft_fee_schedule.items():
            cpt_modifier_tuple = tuple(
                (cpt, frozenset(modifiers)) for cpt, modifiers in entry['cpt_modifiers']
            )

            if cpt_modifier_tuple in cpt_modifier_hash:
                if cpt_modifier_tuple not in repeats:
                    repeats[cpt_modifier_tuple] = [cpt_modifier_hash[cpt_modifier_tuple], key]
                else:
                    repeats[cpt_modifier_tuple].append(key)
            else:
                cpt_modifier_hash[cpt_modifier_tuple] = key

        if repeats:
            # print("Repeated CPT-modifier combinations found:")
            for cpt_mod, entries in repeats.items():
                print(f"\nCPT-modifier combination: {cpt_mod}")
                print("Found in entries:")
                for entry in entries:
                    print(f"- {entry}")
        # else:
            # print("No repeated CPT-modifier combinations found.")

        return repeats

    def _send_to_supabase(self, soft_fee_schedule: Dict[str, Dict[str, Any]]):
        for key, entry in soft_fee_schedule.items():
            # print(f"Sending to Supabase: {key}")
            # print(f"Entry: {entry}")
            hash_id = uuid.uuid4()
            data = {
                'service_date': entry['service_date'],
                'patient_name': entry['patient_name'],
                'cpt_modifiers': entry['cpt_modifiers'],
                'paid_amount': entry['paid_amount'],
                'payer_name': self.payer_name,
                'linker': entry['linker'],
                'payer_group_name': self.payer_group_name,
                'hash_id': str(hash_id)  # Convert UUID to string
            }
            
            try:
                # TODO: make table name
                response = self.supabase.table('underpayments_hash').insert(data).execute()
                
                # if len(response.data) > 0:
                #     print(f"Successfully inserted entry for {key}")
                # else:
                #     print(f"Failed to insert entry for {key}")
            except Exception as e:
                print(f"Error inserting entry for {key}: {str(e)}")

    def _save_to_csv(self, soft_fee_schedule: Dict[str, Dict[str, Any]], filename: str):
        with open(filename, 'w', newline='') as csvfile:
            fieldnames = ['service_date', 'patient_name', 'cpt_modifiers', 'paid_amount', 'linker']
            writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
            
            writer.writeheader()
            for key, entry in soft_fee_schedule.items():
                writer.writerow({
                    'service_date': entry['service_date'],
                    'patient_name': entry['patient_name'],
                    'cpt_modifiers': json.dumps(entry['cpt_modifiers']),
                    'paid_amount': entry['paid_amount'],
                    'linker': entry['linker']
                })
        print(f"Data saved to {filename}")

    def process_fee_schedule(self, output_type='supabase'):
        """
        Process the fee schedule and save it to Supabase or CSV.

        Parameters:
            output_type (str): The type of output to save the fee schedule as.
                'supabase': Save to Supabase.
                'csv': Save to CSV file.

        Outputs:
            None: stored in supabase or csv

        Formatted:
        "20220606-MADELINE  JIN": {
            "service_date": 20220606,
            "patient_name": "MADELINE  JIN",
            "cpt_modifiers": [
                    [
                        "99215",
                        [59]
                    ],
                    [
                        "99215",
                        [25]
                    ]
                ],
            paid_amount": 235.22
        },
        """
        lifecycle_hash = self.cpt_pull(self.payer_name)
        soft_fee_schedule = self._soft_fee_schedule(lifecycle_hash)
        repeats = self._check_for_repeats(soft_fee_schedule)
        
        if output_type == 'supabase':
            self._send_to_supabase(soft_fee_schedule)
        elif output_type == 'csv':
            self._save_to_csv(soft_fee_schedule, 'anthem_fee_schedule.csv')
        else:
            raise ValueError("Invalid output_type. Choose 'supabase' or 'csv'.")

# Usage example
# supabase_url = "https://okqwyrhqmgeezvexlohm.supabase.co"
# supabase_key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9rcXd5cmhxbWdlZXp2ZXhsb2htIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjQ0MDQ4MzcsImV4cCI6MjAzOTk4MDgzN30.u5DL-fYIvJMU42j5Iny_GdTH8znYM2UCddjyfKrLYJ8"


def get_payer_group(payer_name):
    # Mapping of payer names to groups
    payer_to_group = {
        # UnitedHealthcare and Affiliates
        "UNITEDHEALTHCARE OF CALIFORNIA INC": "UnitedHealthcare",
        "UNITED MEDICAL RESOURCES": "UnitedHealthcare",
        "UMR FORMERLY COMMONWEALTH ADMINISTRATORS, LLC": "UnitedHealthcare",
        "UHC GOVERNMENT EMPLOYEES HEALTH ASSOC": "UnitedHealthcare",
        "UNITEDHEALTHCARE": "UnitedHealthcare",
        "UMR - SAN ANTONIO (FORMERLY BENEFIT PLANNERS)": "UnitedHealthcare",
        "UMR SUTTERSELECT": "UnitedHealthcare",
        "UMR": "UnitedHealthcare",
        "UNITED HEALTHCARE INSURANCE COMPANY": "UnitedHealthcare",
        "UHC": "UnitedHealthcare",
        "UNITED HEALTHCARE OF ALL STATES": "UnitedHealthcare",
        "OXFORD HEALTH": "UnitedHealthcare",
        "UMR (FORMERLY WAUSAU)": "UnitedHealthcare",
        "WAUSAU": "UnitedHealthcare",
        
        # Cigna and Affiliates
        "CIGNA": "CIGNA",
        "CIGNA HEALTH AND LIFE INSURANCE COMPANY": "CIGNA",
        "CIGNA HEALTH LIFE": "CIGNA",
        "GREATWESTHEALTHCARE-CIGNA": "CIGNA",
        
        # Anthem Blue Cross and Affiliates
        "ANTHEM": "Anthem Blue Cross",
        "ANTHEM BLUE CROSS ACCOUNT": "Anthem Blue Cross",
        "ANTHEM BC LIFE & HEALTH INS CO": "Anthem Blue Cross",
        "BLUE CROSS OF CALIFORNIA": "Anthem Blue Cross",
        "BLUE CROSS OF CALIFORNIA (CA)": "Anthem Blue Cross",
        
        # Blue Shield of California
        "BLUE SHIELD OF CALIFORNIA": "Blue Shield of California",
        "CA BS": "Blue Shield of California",
        "CALIFORNIA PHYSICIANS SERVICE DBA BLUE SHIELD CA": "Blue Shield of California",
        
        # Medicaid / Medi-Cal
        "CA MEDI-CAL": "Medicaid/Medi-Cal",
        "CA MEDICAID": "Medicaid/Medi-Cal",
        "MEDICAID OF CALIFORNIA": "Medicaid/Medi-Cal",
        "STATE OF CALIFORNIA - DEPARTMENT OF HEALTH CARE SERVICES": "Medicaid/Medi-Cal",
        
        # Aetna
        "AETNA": "AETNA",
        
        # TRICARE
        "TRICARE WEST": "TRICARE",
        "PGBA,LLC": "TRICARE",
        
        # John Muir Health
        "JOHN MUIR": "John Muir Health",
        "JOHN MUIR HEALTH PHYSICIAN NETWORK": "John Muir Health",
        
        # Hill Physicians Medical Group
        "HILL PHYSICIANS MEDICAL GROUP": "Hill Physicians Medical Group",
        "HILL PHYSICIANS MEDICAL GROUP INC": "Hill Physicians Medical Group",
        
        # Local Health Plans
        "HEALTH PLAN OF SAN JOAQUIN": "Local Health Plans",
        "HEALTH PLAN OF SAN MATEO": "Health Plan of San Mateo",
        "ALAMEDA ALLIANCE FOR HEALTH": "Local Health Plans",
        "COMMUNITY HEALTH CENTER NETWORK": "COMMUNITY HEALTH CENTER NETWORK",
        
        # GEHA
        "GEHA": "GEHA",
        
        # FEP Basic Claims Account
        "FEP BASIC CLAIMS ACCOUNT-FACETS": "FEP Basic Claims Account",
    }
    
    # Return the group for the given payer name
    return payer_to_group.get(payer_name, "Unknown")

if __name__ == "__main__":
    # Example usage of the FeeScheduleProcessor
    table_name = "ra"
    service_line_table_name = "ra_service_lines"

    supabase_url = os.getenv("SUPABASE_URL")
    supabase_key = os.getenv("SUPABASE_KEY")
    supabase: Client = create_client(supabase_url, supabase_key)


    payer_name_list = [
        "AETNA", "TRICARE WEST", "CA MEDI-CAL", "UNITEDHEALTHCARE OF CALIFORNIA INC",
        "CA BS", "MEDICAID OF CALIFORNIA", "CIGNA", "UNITED MEDICAL RESOURCES",
        "HEALTH PLAN OF SAN JOAQUIN", "BLUE CROSS OF CALIFORNIA (CA)",
        "UMR FORMERLY COMMONWEALTH ADMINISTRATORS, LLC",
        "CIGNA HEALTH AND LIFE INSURANCE COMPANY",
        "STATE OF CALIFORNIA - DEPARTMENT OF HEALTH CARE SERVICES",
        "JOHN MUIR", "WAUSAU", "HEALTH PLAN OF SAN MATEO",
        "FEP BASIC CLAIMS ACCOUNT-FACETS", "UHC GOVERNMENT EMPLOYEES HEALTH ASSOC",
        "UNITEDHEALTHCARE", "GREATWESTHEALTHCARE-CIGNA", "GEHA",
        "UMR - SAN ANTONIO (FORMERLY BENEFIT PLANNERS)", "UMR SUTTERSELECT", "UMR",
        "BLUE CROSS OF CALIFORNIA", "UNITED HEALTHCARE INSURANCE COMPANY",
        "ANTHEM BLUE CROSS ACCOUNT", "JOHN MUIR HEALTH PHYSICIAN NETWORK",
        "COMMUNITY HEALTH CENTER NETWORK", "BLUE SHIELD OF CALIFORNIA", "UHC", "HILL PHYSICIANS MEDICAL GROUP", "CA MEDICAID",
        "HILL PHYSICIANS MEDICAL GROUP INC", "ANTHEM",
        "ALAMEDA ALLIANCE FOR HEALTH", "UMR (FORMERLY WAUSAU)",
        "UNITED HEALTHCARE OF ALL STATES", "OXFORD HEALTH",
        "CALIFORNIA PHYSICIANS SERVICE DBA BLUE SHIELD CA", "CIGNA HEALTH LIFE",
        "ANTHEM BC LIFE & HEALTH INS CO", "PGBA,LLC"
    ]

    for payer_name in tqdm(payer_name_list, desc="Processing payers"):
        # print(f"Processing fee schedule for {payer_name}...")
        payer_group_name = get_payer_group(payer_name)
        processor = FeeScheduleProcessor(supabase, table_name, service_line_table_name, payer_name, payer_group_name)

        # Process fee schedule and save to Supabase
        processor.process_fee_schedule(output_type='supabase')

        # print(f"Fee schedule processing complete for {payer_name}.")

    # Alternatively, process fee schedule and save to CSV
    # processor.process_fee_schedule(output_type='csv')

    print("Fee schedule processing complete.")