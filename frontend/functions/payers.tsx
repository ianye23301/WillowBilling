import { createClient } from "@/utils/supabase/server"


// This is a helper function to help fetch all payers from the view unique_payers
export async function fetchPayers() {
    const supabase = createClient()



    /*
        I ran this SQL statement to get the following view ("unique_payers")

        CREATE VIEW unique_payers AS
        SELECT DISTINCT payer_name
        FROM ra;
    */
    const { data, error } = await supabase
        .from("unique_payers")
        .select("*")

        return data?.map((item: { payer_name: string | null }) => item.payer_name ?? "") ?? []
}

