import { createClient as createDatabaseClient } from "@/utils/supabase/database";

const supabase = createDatabaseClient();

export const fetchPayerMatrix = async () => {
    const query = supabase
        .from("payer_matrix")
        .select("*")
        .order("non_null_count", { ascending: false });
    const { data, error } = await query;
    console.log(data);
    return data;
};
