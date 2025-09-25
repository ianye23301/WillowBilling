"use client"
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { DateInput } from "@/components/ui/date-input"
import { format } from 'date-fns'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { createClient } from "@/utils/supabase/client"
import { toast } from "sonner"
import { Popover } from '@/components/ui/popover'
import { PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CalendarIcon } from '@radix-ui/react-icons'
import { Calendar } from '@/components/ui/calendar'
import { cn } from '@/lib/utils'
import { Separator } from '@/components/ui/separator'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Trash2 } from 'lucide-react'

import { useState, useEffect } from "react"
import { SupabaseLog, SupabaseClaim, SupabasePatient } from "./temp-types"


const logSchema = z.object({ 
    // Log Information
    transaction_date: z.date(), 
    note: z.string().optional(),
  
  
    // Both Information
    stage: z.enum(["superbill-received", "claim-submitted", "claim-rejected", "claim-denied", "claim-resubmitted", "claim-appealed", "claim-approved"], {
      errorMap: () => ({ message: "Invalid action type" })
    }),
    patient_responsibility: z.number().optional(),
    // stage_information: z.object({
    //   approved_amount: z.number().optional(), 
    //   reason: z.string().optional()
    // }).optional()
})
type FormValues = z.infer<typeof logSchema>



// Claim and Log schema is defined elsewhere in archive. Note to look at this (if considering edge cases where the payer information / fundamental demographic information must be changed).

interface ClaimFormProps { 
    // onSubmit: (data: FormValues) => void; 
    claimDefaultValues: SupabaseClaim
    patientDefaultValues: SupabasePatient
}

interface StripeInvoiceResponse {
  success: boolean
  invoiceId: string
  invoiceUrl: string
  amount: number
  dueDate: Date
}

export default function ClaimForm ({ claimDefaultValues, patientDefaultValues }: ClaimFormProps) { 
    const supabase = createClient()
    const [showResponseFields, setShowResponseFields] = useState(false)

    // This is for whenever nothing needs to be edited within the actual claim data
    const [ simpleLogDefaultValues, setSimpleLogDefaultValues ] = useState<FormValues | null>();

    // complex log will appear whenever we need to edit data within the actual claim.

    const form = useForm<z.infer<typeof logSchema>>({ 
        resolver: zodResolver(logSchema),
        defaultValues: {
            transaction_date: new Date(),
        }
    })

    // Initially find the newest log, and try to auto-fill
    useEffect(() => { 
      const fetchAndAssignLogs = async () => { 
        const { data: logs }= await supabase.from("willow_logs" as string).select("*").eq("claim_id", claimDefaultValues.id)
        
        if (logs && logs.length !== 0 ){
          // Sort logs by transaction_date in descending order (most recent first)
          const sortedLogs = logs.sort((a, b) => 
            new Date(b.transaction_date).getTime() - new Date(a.transaction_date).getTime()
          );

          // Get the most recent log
          const mostRecentLog = sortedLogs[0];

          // Assign the most recent log to simpleLogDefaultValues
          setSimpleLogDefaultValues({
            transaction_date: new Date(mostRecentLog.transaction_date),
            note: mostRecentLog.note ? mostRecentLog.note : undefined,
            stage: mostRecentLog.stage,
          });
        }
      }

      fetchAndAssignLogs()
    }, [])

    // Default, to check if the form is invalid.
      useEffect(() => {
        if (!form.formState.isValid) {
          console.log("Form is invalid. Errors:", form.formState.errors);
        }
      }, [form.formState.isValid, form.formState.errors]);

      const createStripePayment = async (params: {
        email: string
        amount: number
        method: string
        note: string
        // claim_id: string
      }): Promise<{
        success: boolean
        invoiceId: string
        invoiceUrl: string 
        paymentId: number
        error?: string
        dueDate: Date
      }> => {
        try {
          const response = await fetch('/api/v1/stripe/stripe-create', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(params),
          });

          if (!response.ok) {
            throw new Error('Failed to create payment');
          }

          return await response.json();
        } catch (error) {
          return {
            success: false,
            invoiceId: '',
            invoiceUrl: '',
            paymentId: 0,
            error: error instanceof Error ? error.message : 'An unknown error occurred',
            dueDate: new Date()
          };
        }
      };

      async function handleSubmit(values: FormValues) { 
        console.log("Handle Submit Values are: ", values)
        const validationResult = await form.trigger();
        if (validationResult) {
            // Create the log entry
            const dataToSubmit = {
                id: crypto.randomUUID(),
                claim_id: claimDefaultValues.id, 
                transaction_date: values.transaction_date.toISOString(),
                note: values.note || null,
                stage: values.stage,
            };

            const { data, error } = await supabase
                .from("willow_logs" as string)
                .insert(dataToSubmit)

            if (error) { 
                toast.error("Error occurred during log submission: " + error.message)
                return
            }

            // If claim is approved and patient responsibility is set, create payment record and Stripe invoice
            if (values.stage === "claim-approved" && values.patient_responsibility) {
                console.log("Patient responsibility is: ", values.patient_responsibility)
                toast.success("Patient repsonsibility: " + values.patient_responsibility)
                // Create Stripe invoice
                const stripeResponse = await createStripePayment({
                    email: patientDefaultValues.email,
                    amount: values.patient_responsibility,
                    method: 'stripe',
                    note: `Payment request for claim ${claimDefaultValues.id}`,
                    // claim_id: claimDefaultValues.id,
                });

                toast.success("URL is: " + stripeResponse.invoiceUrl)
                if (stripeResponse.success) {
                    toast.success("Successfully created invoice on Stripe.")
                    toast.success("URL is: " + stripeResponse.invoiceUrl)
                }
                else { 
                    toast.error(`Failed to create response. Error: ${stripeResponse.error || ""}`)
                }



                // Create payment record with Stripe invoice URL
                const paymentData = {
                    id: stripeResponse.paymentId,
                    claim_id: claimDefaultValues.id,
                    last_reminded: null,
                    reminder_count: 0,
                    due_amount: values.patient_responsibility,
                    paid_amount: 0,
                    status: 'unpaid',
                    payment_date: null,
                    stripe_invoice_url: stripeResponse.invoiceUrl
                }

                const { error: paymentError } = await supabase
                    .from("willow_payments" as string)
                    .insert(paymentData)

                if (paymentError) {
                    toast.error("Error creating payment record: " + paymentError.message)
                    return
                }
            }

            // Update claim status
            const { error: claimsError } = await supabase
                .from("willow_claims" as string)
                .update({ stage: values.stage })
                .eq('id', claimDefaultValues.id)

            if (claimsError) { 
                toast.error("Error occurred during claims update: " + claimsError)
                return
            }

            setAllLogs(prevLogs => [dataToSubmit, ...prevLogs])
            toast.success("Log submitted successfully!")
            form.reset({
                transaction_date: new Date(),
                note: '',
                stage: values.stage
            })
        } else {
            console.log("Form is invalid", form.formState.errors)
        }
      }

    useEffect(() => {
      if (simpleLogDefaultValues) {
        form.reset(simpleLogDefaultValues);
      }
    }, [simpleLogDefaultValues, form]);

    const [allLogs, setAllLogs] = useState<SupabaseLog[]>([]);

    // Fetch all logs for the current claim
    useEffect(() => {
        const fetchAllLogs = async () => {
            const { data: logs, error } = await supabase
                .from("willow_logs" as string)
                .select("*")
                .eq("claim_id", claimDefaultValues.id)
                .order('transaction_date', { ascending: false });
            
            if (error) {
                console.error("Error fetching logs:", error);
                toast.error("Failed to fetch logs");
            } else {
                setAllLogs(logs);
            }
        };

        fetchAllLogs();
    }, [claimDefaultValues.id]);

    // Add this function to handle log deletion
    const handleDeleteLog = async (logId: string) => {
        const { error } = await supabase
            .from("willow_logs" as string)
            .delete()
            .eq('id', logId)

        if (error) {
            console.error("Error deleting log:", error)
            toast.error("Failed to delete log")
        } else {
            toast.success("Log deleted successfully")
            // Update the local state to remove the deleted log
            setAllLogs(allLogs.filter(log => log.id !== logId))
        }
    }

    return (
        <>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <FormField
                            control={form.control}
                            name="transaction_date"
                            render={({ field }) => (
                                <FormItem className="flex flex-col">
                                    <FormLabel>Transaction Date</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <FormControl>
                                                <Button
                                                    variant={"outline"}
                                                    className={cn(
                                                        "w-[240px] pl-3 text-left font-normal",
                                                        !field.value && "text-muted-foreground"
                                                    )}
                                                >
                                                    {field.value ? (
                                                        format(field.value, "PPP")
                                                    ) : (
                                                        <span>Pick a date</span>
                                                    )}
                                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                </Button>
                                            </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar
                                                mode="single"
                                                selected={field.value}
                                                onSelect={field.onChange}
                                                disabled={(date) =>
                                                    date > new Date() || date < new Date("1900-01-01")
                                                }
                                                initialFocus
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="note"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Note</FormLabel>
                                    <FormControl>
                                        <Textarea {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="stage"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Stage</FormLabel>
                                    <Select 
                                        onValueChange={(value) => {
                                            field.onChange(value)
                                            setShowResponseFields(value === "claim-approved")
                                        }} 
                                        defaultValue={field.value} 
                                        value={field.value}
                                    >
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a stage" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="superbill-received">Superbill Received</SelectItem>
                                            <SelectItem value="claim-submitted">Claim Submitted</SelectItem>
                                            <SelectItem value="claim-rejected">Claim Rejected</SelectItem>
                                            <SelectItem value="claim-denied">Claim Denied</SelectItem>
                                            <SelectItem value="claim-resubmitted">Claim Resubmitted</SelectItem>
                                            <SelectItem value="claim-appealed">Claim Appealed</SelectItem>
                                            <SelectItem value="claim-approved">Claim Approved</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {showResponseFields && (
                            <FormField
                                control={form.control}
                                name="patient_responsibility"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Patient Responsibility ($)</FormLabel>
                                        <FormControl>
                                            <Input 
                                                type="number" 
                                                step="0.01"
                                                min="0"
                                                {...field}
                                                onChange={e => field.onChange(parseFloat(e.target.value))}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}

                        <Button type="submit">Submit</Button>
                    </div>
                </form>
            </Form>

            <Separator className="my-8" />

            <Card>
                <CardHeader>
                    <CardTitle>Claim Logs</CardTitle>
                </CardHeader>
                <CardContent>
                    {allLogs.length > 0 ? (
                        <ul className="space-y-4">
                            {allLogs.map((log) => (
                                <li key={log.id} className="border-b pb-2">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p><strong>Date:</strong> {format(new Date(log.transaction_date), "PPP")}</p>
                                            <p><strong>Stage:</strong> {log.stage}</p>
                                            {log.note && <p><strong>Note:</strong> {log.note}</p>}
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleDeleteLog(log.id)}
                                            className="text-destructive hover:text-destructive/90"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p>No logs found for this claim.</p>
                    )}
                </CardContent>
            </Card>
        </>
    )
}
