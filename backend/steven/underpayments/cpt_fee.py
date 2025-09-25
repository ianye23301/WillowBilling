from supabase import create_client, Client
from typing import Dict, Any
from collections import defaultdict
import json

supabase_url = "https://okqwyrhqmgeezvexlohm.supabase.co"
supabase_key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9rcXd5cmhxbWdlZXp2ZXhsb2htIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjQ0MDQ4MzcsImV4cCI6MjAzOTk4MDgzN30.u5DL-fYIvJMU42j5Iny_GdTH8znYM2UCddjyfKrLYJ8"
supabase: Client = create_client(supabase_url, supabase_key)

def create_cpt_fee_map_service_line():
    # Fetch rows from the ra_service_lines table where payer_name is ANTHEM
    response = supabase.table('ra_service_lines').select('*').eq('payer_name', 'ANTHEM').execute()
    
    cpt_modifier_fee_map = defaultdict(lambda: defaultdict(lambda: {"cost": 0, "appearances": 0}))
    
    count = 0
    for row in response.data:
        # Create a string key from the procedure code and modifiers
        key = f"{row['procedure_code']}_{','.join(row.get('modifiers', []))}"
        paid_amount = row['paid_amount']
        billed_amount = row['billed_amount']
        
        # Update the inner map
        cpt_modifier_fee_map[key][str(paid_amount)]["cost"] += billed_amount
        cpt_modifier_fee_map[key][str(paid_amount)]["appearances"] += 1
        
        count += 1
    
    print(f"Total rows processed: {count}")
    
    # Convert to regular dict and return as JSON
    return json.dumps(dict(cpt_modifier_fee_map), default=lambda x: dict(x) if isinstance(x, defaultdict) else x)

def create_cpt_fee_map():
    response = supabase.table('ra').select('*').eq('payer_name', 'ANTHEM').execute()

    print(response.data)
    
create_cpt_fee_map()