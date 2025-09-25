from supabase import create_client, Client
from dotenv import load_dotenv
import os
from underpayment_detection import UnderpaymentDetection
from file_manager import FeeScheduleProcessor
from uuid import uuid4
from tqdm import tqdm

load_dotenv()   

def generate_underpayment_data(supabase: Client, payer_name_list: list):
    """
    Generates underpayment data
    """
    underpayment_detection = UnderpaymentDetection(supabase)

    counter_of_no_underpayment = 0

    counter_of_underpayment = 0

    for payer_name in tqdm(payer_name_list, desc="Processing payers"):
        fee_schedule_processor = FeeScheduleProcessor(supabase, "ra", "ra_service_lines", payer_name, payer_name)
        soft_fee_schedule = fee_schedule_processor.cpt_pull(payer_name)

        soft_fee_schedule_list = list(soft_fee_schedule.values())
        # print("SOFT FEE SCHEDULE (first entry):", soft_fee_schedule_list[0])
        for claim in soft_fee_schedule_list:
            underpayment_bool, underpayment_data, payer_group = underpayment_detection.detect_underpayments(claim['cpt_modifiers'], payer_name, claim['paid_amount'], claim['patient_name'], claim['service_date'], claim['linker'])

            if(underpayment_bool):
                variance = claim['paid_amount'] - underpayment_data['paid_amount']

                supabase.table('underpayments').insert({
                    'linker': claim['linker'],
                    'patient_name': claim['patient_name'],
                    'service_date': claim['service_date'],
                    'paid_amount': claim['paid_amount'],
                    'transaction_date': claim['transaction_date'],
                    'payer_name': payer_name,
                    'variance': variance,
                    'payer_group': payer_group,
                    'underpayment_linker': underpayment_data['linker'],
                }).execute()

                counter_of_underpayment += 1

            else:
                counter_of_no_underpayment += 1

    print("Counter of no underpayment: ", counter_of_no_underpayment)
    print("Counter of underpayment: ", counter_of_underpayment)

     

if __name__ == "__main__":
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
    supabase_url = os.getenv("SUPABASE_URL")
    supabase_key = os.getenv("SUPABASE_KEY")
    supabase: Client = create_client(supabase_url, supabase_key)

    generate_underpayment_data(supabase, payer_name_list)
