"use client"
import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Image from 'next/image'
import HeartOfTheValley from "@/public/images/Heart of the Valley.png"
import { signup } from "@/app/(auth)/actions"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { LoadingOverlay } from "@/components/LoadingOverlay"
import { redirect, useSearchParams } from 'next/navigation'
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { toast } from "sonner"

const formSchema = z.object({
  firstName: z.string().min(2, {
    message: "First name must be at least 2 characters.",
  }),
  lastName: z.string().min(2, {
    message: "Last name must be at least 2 characters.",
  }),
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
  password: z.string().min(8, {
    message: "Password must be at least 8 characters.",
  }),
  confirmPassword: z.string(),
  facility: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
}).refine((data) => {
  if (data.facility === "Heart of the Valley") {
    return data.email.endsWith("@heartofthevalley.us") || data.email === "liu.lawrence45@gmail.com";
  }
  return true;
}, {
  message: "For Heart of the Valley, email must end with @heartofthevalley.us",
  path: ["email"],
})

export default function SignUpForm() {
  const [showFacilityInfo, setShowFacilityInfo] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const searchParams = useSearchParams()

  useEffect(() => {
    if (searchParams.get('success') === 'true') {
      toast.success("Thanks for signing up!", {
        description: "Redirecting you to login now...",
        duration: 5000,
      })
      redirect("/login")
    }

    const error = searchParams.get('error')
    if (error) {
      const errorMessage = decodeURIComponent(error);
      if (errorMessage.includes("User already registered")) {
        toast.error("User already registered", {
          description: "Log in now!",
          duration: 5000,
        });
        redirect("/login");
      } else {
        toast.error("Error received:", {
          description: errorMessage,
          duration: 5000,
        });
      }
      redirect("/login")
      // setErrorMessage(decodeURIComponent(error))
    }
  }, [searchParams])

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
      facility: "",
    },
    mode: "onChange", // This will validate on change, giving immediate feedback
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true)
    const formData = new FormData()
    Object.entries(values).forEach(([key, value]) => {
      formData.append(key, value)
    })
    await signup(formData)
    setIsLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      { isLoading && <LoadingOverlay /> }
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-2xl mb-6 text-center text-[#8271EB] font-semibold">Willow Account Registration</h2>
        
        {errorMessage && (
          <Alert variant="destructive" className="mb-4">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Name</FormLabel>
                    <FormControl>
                      <Input placeholder="John" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="john@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm Password</FormLabel>
                  <FormControl>
                    <Input type="password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="facility"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Facility</FormLabel>
                  <Select onValueChange={(value) => {
                    field.onChange(value)
                    setShowFacilityInfo(value === "Heart of the Valley")
                  }}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a facility" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Heart of the Valley">Heart of the Valley</SelectItem>
                      <SelectItem value="Willow Medical Group">Willow Medical Group</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            {showFacilityInfo && (
              <div className="p-4 bg-[#8271EB] bg-opacity-10 rounded-md">
                <h3 className="font-semibold text-[#8271EB] mb-2">Heart of the Valley</h3>
                <div className="flex w-full justify-center">
                  <Image src={HeartOfTheValley} alt="Heart of the Valley" width={200} height={200} className="my-4" />
                </div>
                <p className="text-sm text-gray-600 italic">5933 Coronado Ln STE 104, Pleasanton, CA 94588</p>
                <p className="text-sm text-gray-600 mt-1">A pediatric cardiology and heart center for children.</p>
              </div>
            )}
            <Button type="submit" className="text-medium w-full bg-[#8271EB] hover:bg-[#6A5AC1] text-white">
              Sign Up
            </Button>
          </form>
        </Form>
      </div>
    </div>
  )
}
