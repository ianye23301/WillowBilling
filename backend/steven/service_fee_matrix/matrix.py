from supabase import create_client, Client
import dotenv
import pandas as pd
import os

dotenv.load_dotenv()

supabase_url = os.getenv("SUPABASE_URL")
supabase_key = os.getenv("SUPABASE_KEY")

class MatrixGenerator:
    def __init__(self, supabase: Client):
        self.supabase = supabase

    def generate_matrix(self):
        service_fee, errors = self.supabase.table("ra_service_lines").select("*").execute()

        print("Errors: ", errors)
        # print("Service Fee: ", service_fee[1])

        df = pd.DataFrame(service_fee[1])

        # Normalize payer names capitalization
        df['payer_name'] = df['payer_name'].str.title()

        # Convert columns to numeric, coercing errors to NaN
        df['total_pr'] = pd.to_numeric(df['total_pr'], errors='coerce')
        df['paid_amount'] = pd.to_numeric(df['paid_amount'], errors='coerce')

        # Calculate the allowed_amount by adding total_pr and paid_amount
        df['allowed_amount'] = df['total_pr'] + df['paid_amount']

        # Drop rows with NaN values in 'allowed_amount'
        df = df.dropna(subset=['allowed_amount'])

        occurrences_df = df.groupby(['procedure_code', 'payer_name', 'allowed_amount']).size().reset_index(name='occurrences')

        # Filter the occurrences_df to keep only rows where occurrences > 3
        filtered_df = occurrences_df[occurrences_df['occurrences'] > 3].reset_index(drop=True)

        # Sort the dataframe
        filtered_df = filtered_df.sort_values(['procedure_code', 'payer_name', 'allowed_amount'], ascending=[True, True, False])
        
        # Keep only the row with the highest allowed amount for each procedure_code and payer_name combination
        filtered_df = filtered_df.groupby(['procedure_code', 'payer_name']).first().reset_index()
        
        # Sort again to maintain the original sorting order
        filtered_df = filtered_df.sort_values(['procedure_code', 'payer_name', 'allowed_amount'], ascending=[True, True, True])

        # Calculate non-null counts for each payer and CPT code
        non_null_counts = df.groupby(['procedure_code', 'payer_name']).size().reset_index(name='non_null_count')

        # Merge non_null_counts with filtered_df
        filtered_df = pd.merge(filtered_df, non_null_counts, on=['procedure_code', 'payer_name'])

        # Sort by non_null_count in descending order
        filtered_df = filtered_df.sort_values(['non_null_count', 'procedure_code', 'payer_name'], ascending=[False, True, True])

        # Print the result (optional, for debugging)
        print(filtered_df.head(20))
        print(filtered_df.shape)

        # Insert the filtered DataFrame into the 'payer_matrix' table
        data_to_insert = filtered_df.to_dict(orient='records')
        insert_response, insert_errors = self.supabase.table("payer_matrix_v2").insert(data_to_insert).execute()

        if insert_errors:
            print("Insert Errors: ", insert_errors)
        else:
            print("Data inserted successfully into payer_matrix.")

        return filtered_df

    def generate_matrix_without_filtering(self):
        service_fee, errors = self.supabase.table("ra_service_lines").select("*").execute()

        print("Errors: ", errors)
        # print("Service Fee: ", service_fee[1])

        df = pd.DataFrame(service_fee[1])

        # Normalize payer names capitalization
        df['payer_name'] = df['payer_name'].str.title()

        # Convert columns to numeric, coercing errors to NaN
        # df['total_pr'] = pd.to_numeric(df['total_pr'], errors='coerce')
        df['paid_amount'] = pd.to_numeric(df['paid_amount'], errors='coerce')
        df['deductible'] = pd.to_numeric(df['deductible'], errors='coerce')
        df['coinsurance'] = pd.to_numeric(df['coinsurance'], errors='coerce')
        df['copay'] = pd.to_numeric(df['copay'], errors='coerce')

        # Calculate the allowed_amount by adding total_pr and paid_amount
        df['allowed_amount'] = df['deductible'] + df['coinsurance'] + df['copay'] + df['paid_amount']

        # Remove rows where allowed_amount is 0
        df = df[df['allowed_amount'] != 0]

        # Drop rows with NaN values in 'allowed_amount'
        df = df.dropna(subset=['allowed_amount'])

        # Group by procedure_code and payer_name, and calculate occurrences and max occurrences
        grouped = df.groupby(['procedure_code', 'payer_name', 'allowed_amount']).size().reset_index(name='occurrences')
        max_occurrences = grouped.groupby(['procedure_code', 'payer_name'])['occurrences'].max().reset_index(name='max_occurrences')

        # Merge max_occurrences back to the grouped dataframe
        grouped = pd.merge(grouped, max_occurrences, on=['procedure_code', 'payer_name'])

        # Apply the new logic for selecting allowed_amount
        def select_allowed_amount(group):
            if group['max_occurrences'].iloc[0] <= 1:
                return group.iloc[0]
            else:
                filtered_group = group[group['occurrences'] >= 3]
                if filtered_group.empty:
                    return group.nlargest(1, 'allowed_amount').iloc[0]
                else:
                    return filtered_group.nlargest(1, 'allowed_amount').iloc[0]

        result_df = grouped.groupby(['procedure_code', 'payer_name']).apply(select_allowed_amount).reset_index(drop=True)

        # Calculate non-null counts for each payer and CPT code
        non_null_counts = df.groupby(['procedure_code', 'payer_name']).size().reset_index(name='non_null_count')

        # Merge non_null_counts with result_df
        result_df = pd.merge(result_df, non_null_counts, on=['procedure_code', 'payer_name'])

        # Sort by non_null_count in descending order
        result_df = result_df.sort_values(['non_null_count', 'procedure_code', 'payer_name'], ascending=[False, True, True])

        # Print the result (optional, for debugging)
        print(result_df.head(20))
        print(result_df.shape)

        # Insert the result DataFrame into the 'payer_matrix' table
        data_to_insert = result_df.to_dict(orient='records')
        insert_response, insert_errors = self.supabase.table("payer_matrix").insert(data_to_insert).execute()

        if insert_errors:
            print("Insert Errors: ", insert_errors)
        else:
            print("Data inserted successfully into payer_matrix.")

        return result_df

if __name__ == "__main__":
    supabase = create_client(supabase_url, supabase_key)
    matrix_generator = MatrixGenerator(supabase)
    matrix_generator.generate_matrix_without_filtering()

    # pull 20 rows from payer_matrix
    # payer_matrix, errors = supabase.table("payer_matrix").select("*").limit(20).execute()
    # print(payer_matrix)
