import { createClient as createAuthClient } from "@/utils/supabase/server";
import { User, Resident } from "@/constants/types";
import { createClient as createDatabaseClient } from "@/utils/supabase/database";

export async function fetchUser(): Promise<User> {
    const supabase = createAuthClient();
    const { data: userAuthData, error: userAuthError } = await supabase.auth.getUser();
    if (userAuthError) {
        throw new Error("The following error occurred during auth check: " + userAuthError.message);
    }
    else { 
        const supabase = createDatabaseClient();
        const { data: userData, error: userDataError } = await supabase.from("users").select("*").eq("email", userAuthData.user.email).single<User>();
        if (userDataError) {
            throw new Error("The following error occurred during user data fetch: " + userDataError.message);
        }
        else {
            return userData;
        }
    }
}


export async function fetchResidents({facility_id}: {facility_id: string}): Promise<Resident[]> { 
    const supabase = createDatabaseClient();
    const { data: residentsData, error: residentsDataError } = await supabase.from("residents").select("*").eq("facility_id", facility_id);
    if (residentsDataError) {
        throw new Error("The following error occurred during residents data fetch: " + residentsDataError.message);
    }
    else {
        return residentsData as Resident[]; 
    }
}