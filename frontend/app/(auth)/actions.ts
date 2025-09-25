'use server'

import { revalidatePath } from 'next/cache'
import { permanentRedirect, redirect } from 'next/navigation'

import { createClient } from '@/utils/supabase/server'
import { createClient as createDatabaseClient} from '@/utils/supabase/database'

export async function login(formData: FormData) {
  const supabase = createClient()

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    return { error: 'Invalid email or password. Please try again.' }
  }

  return { success: 'Login successful. Redirecting to dashboard...' }
}

export async function signup(formData: FormData) {
  const supabase = createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string

  const { data: signupData, error } = await supabase.auth.signUp(
    {
      email: email,
      password: password,
      options: {
        emailRedirectTo: 'https://app.seewillow.com/dashboard'
      }
    }
  )
  if (error) {
    console.log("Error: ", error)
    redirect('/willow-partners/signup?error=' + encodeURIComponent(error.message))
  }

  else { 
    const { data, error: insertError } = await supabase.from('users').insert({
      first_name: formData.get('firstName') as string ?? "",
      last_name: formData.get('lastName') as string ?? "",
      facility: formData.get('facility') as string ?? "",
      email: signupData.user?.email ?? "",
      id: signupData.user?.id ? signupData.user?.id : ""
    })

    if (insertError) {
      console.log("Insert error: ", insertError)
      redirect('/willow-partners/signup?error=' + encodeURIComponent(insertError.message))
    }

    console.log("Sign up data: ", signupData)

    redirect('/willow-partners/signup?success=true')
  }
}

export async function signOut() { 
  const supabase = createClient()
  await supabase.auth.signOut()
}
