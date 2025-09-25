from supabase import create_client, Client

supabase_url = "https://okqwyrhqmgeezvexlohm.supabase.co"
supabase_key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9rcXd5cmhxbWdlZXp2ZXhsb2htIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjQ0MDQ4MzcsImV4cCI6MjAzOTk4MDgzN30.u5DL-fYIvJMU42j5Iny_GdTH8znYM2UCddjyfKrLYJ8"
supabase: Client = create_client(supabase_url, supabase_key)

def test_supabase():
    start_date = "20231201"
    end_date = "20231231"

    data, error = supabase.table("ra").select("*, ra_service_lines(*)").gte("transaction_date", start_date).lte("transaction_date", end_date).execute()

    ra_service_lines_list = []

    for row in data[1]:
        for service_line in row["ra_service_lines"]:
            ra_service_lines_list.append(service_line)

    for row in ra_service_lines_list[0]:
        row["paid_amount"] = float(row["paid_amount"])

    print(sum)


test_supabase()