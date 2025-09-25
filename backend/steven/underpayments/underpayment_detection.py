from supabase import create_client, Client
from dotenv import load_dotenv
import os

load_dotenv()

class UnderpaymentDetection:
    """
    Class for detecting underpayments
    """
    def __init__(self, client):
        self.client = client
    
    def detect_underpayments(self, cpt_modifiers, payer_name, paid_amount, patient_name, service_date, linker):
        """
        Detects if the paid amount is less than the expected amount

        Note: the rpc only works with the table anthem_hash_table_test - need to switch in the table
        """

        payer_group_name = self._get_payer_group(payer_name)
        # print(payer_group_name)
        response = self.client.rpc('match_cpt_modifiers_underpayments', {'json_input': cpt_modifiers, 'payer_group_name_input': payer_group_name}).execute()

        if(len(response.data) == 0):
            # print("No data found")
            return False, None, payer_group_name

        # print(response.data[0]['paid_amount'])

        if(response.data[0]['paid_amount'] == paid_amount):
            self.client.table('underpayments_hash').insert({
                'hash_id': response.data[0]['hash_id'],
                'paid_amount': paid_amount,
                'payer_group_name': payer_group_name,
                'payer_name': payer_name,
                'cpt_modifiers': cpt_modifiers,
                'patient_name': patient_name,
                'service_date': service_date,
                'linker': linker

            }).execute()
            # print("SAME")
            return False, None, payer_group_name


        if(paid_amount < response.data[0]['paid_amount']):
            return True, response.data[0], payer_group_name
        else:
            return False, None, payer_group_name

    def _get_payer_group(self, payer_name):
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


if(__name__ == "__main__"):
    # Initialize your Supabase client
    supabase_url = os.getenv("SUPABASE_URL")
    supabase_key = os.getenv("SUPABASE_KEY")
    supabase: Client = create_client(supabase_url, supabase_key)

    cpt_modifiers = [
        [
            "93306",
            []
        ],
        [
            "93307",
            []
        ],
        [
            "93325",
            []
        ],
        [
            "93000",
            [
            "59"
            ]
        ],
        [
            "99215",
            [
            "25"
            ]
        ]
    ]

    underpayment_bool, paid_amount = UnderpaymentDetection(supabase).detect_underpayments(cpt_modifiers, "ANTHEM", 20.0)
    # print(underpayment_detection.detect_underpayments(cpt_modifiers, "ATHEM", 100))

    print(underpayment_bool, paid_amount)

    # if(underpayment_bool):
    #     print("Underpayment detected", paid_amount)
    # else:
    #     print("No underpayment detected")

            