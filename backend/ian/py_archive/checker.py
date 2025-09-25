import supabase
url = "https://okqwyrhqmgeezvexlohm.supabase.co"
key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9rcXd5cmhxbWdlZXp2ZXhsb2htIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNDQwNDgzNywiZXhwIjoyMDM5OTgwODM3fQ.iR8iEqlP5mpUXpB7elJqM3PcQ0fIUP-fQrvTBq2i2QQ"


client = supabase.create_client(url, key)

def sum_paid_amounts_2024():
  total_paid = 0
  limit = 1000 # Supabase limit of 1000 rows per query
  offset = 0 # Offset to paginate through results
  has_more_data = True

  while has_more_data:
    # Query Supabase for a batch of data
    response = client.table('ra') \
      .select('paid_amount, service_date, status') \
      .gte('service_date', 20230101) \
      .lte('service_date', 20231231) \
      .eq('status', 1) \
      .range(offset, offset + limit - 1) \
      .execute()

    # if response.error:
    #   print("Error fetching data:", response.error)
    #   return 0

    claims = response.data

    # Add up paid_amounts for the current batch
    for claim in claims:
      total_paid += claim['paid_amount']

    # Check if there are more rows to fetch
    if len(claims) < limit:
      has_more_data = False # No more data to fetch
    else:
      offset += limit # Move to the next batch

  return total_paid

# Run the function and print the total paid amounts
total_paid_amount = sum_paid_amounts_2024()
print(f"Total paid amount for claims in 2024 with status 1: {total_paid_amount}")
import supabase
url = "https://okqwyrhqmgeezvexlohm.supabase.co"
key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9rcXd5cmhxbWdlZXp2ZXhsb2htIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNDQwNDgzNywiZXhwIjoyMDM5OTgwODM3fQ.iR8iEqlP5mpUXpB7elJqM3PcQ0fIUP-fQrvTBq2i2QQ"


client = supabase.create_client(url, key)

def sum_paid_amounts_2024():
  total_paid = 0
  limit = 1000 # Supabase limit of 1000 rows per query
  offset = 0 # Offset to paginate through results
  has_more_data = True

  while has_more_data:
    # Query Supabase for a batch of data
    response = client.table('ra') \
      .select('paid_amount, service_date, status') \
      .gte('service_date', 20230101) \
      .lte('service_date', 20231231) \
      .eq('status', 1) \
      .range(offset, offset + limit - 1) \
      .execute()

    # if response.error:
    #   print("Error fetching data:", response.error)
    #   return 0

    claims = response.data

    # Add up paid_amounts for the current batch
    for claim in claims:
      total_paid += claim['paid_amount']

    # Check if there are more rows to fetch
    if len(claims) < limit:
      has_more_data = False # No more data to fetch
    else:
      offset += limit # Move to the next batch

  return total_paid

# Run the function and print the total paid amounts
total_paid_amount = sum_paid_amounts_2024()
print(f"Total paid amount for claims in 2024 with status 1: {total_paid_amount}")