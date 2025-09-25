import { createClient } from "@/utils/supabase/server"

export async function getCurrentUser() { 
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user?.email) { 
        const { data, error } = await supabase.from('users').select('*').eq('email', user.email).single()
        if (error) throw error
        return data
    }
    return null
}