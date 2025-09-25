"use client"
import { createClient } from "@/utils/supabase/client"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { useForm } from "react-hook-form"
import { FieldValues } from "react-hook-form"
import { toast } from "sonner"
import { useState, useEffect } from "react"

export default function PatientsPage() {
    const supabase = createClient()
    const form = useForm()
    const [patients, setPatients] = useState<any>([])

    useEffect(() => {
        fetchPatients()
    }, [])

    const fetchPatients = async () => {
        const { data, error } = await supabase.from("willow_patients" as string).select("*")
        if (error) {
            toast.error("Error fetching patients: " + error.message)
        } else {
            setPatients(data)
        }
    }

    const onSubmit = async (values: FieldValues) => {
        const { data, error } = await supabase.from("willow_patients" as string).insert(values).select()
        if (error) {
            toast.error("Error occurred while uploading patient to supabase: " + error.message)
        } else {
            toast.success("Successfully uploaded patient " + values.first_name + " " + values.last_name + " to supabase")
            // form.reset()
            fetchPatients()
        }
    }

    const handleDeletePatient = async (id: string) => {
        const { error } = await supabase.from("willow_patients" as string).delete().match({ id })
        if (error) {
            toast.error("Error deleting patient: " + error.message)
        } else {
            toast.success("Patient deleted successfully")
            fetchPatients()
        }
    }

    return (
        <div className="grid grid-cols-1">
            <div className="flex flex-col w-full p-6 border-r">
                <h1 className="text-2xl font-bold mb-6">Create New Patient</h1>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            name="first_name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>First Name</FormLabel>
                                    <FormControl>
                                        <input {...field} className="w-full p-2 border rounded" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            name="last_name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Last Name</FormLabel>
                                    <FormControl>
                                        <input {...field} className="w-full p-2 border rounded" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email</FormLabel>
                                    <FormControl>
                                        <input {...field} type="email" className="w-full p-2 border rounded" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            name="phone_number"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Phone Number</FormLabel>
                                    <FormControl>
                                        <input {...field} type="tel" className="w-full p-2 border rounded" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <button type="submit" className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
                            Create Patient
                        </button>
                    </form>
                </Form>
            </div>

            <div className="p-6">
                <h2 className="text-2xl font-bold mb-4">Patient List</h2>
                <table className="w-full border-collapse border border-gray-300">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="border border-gray-300 px-4 py-2">Name</th>
                            <th className="border border-gray-300 px-4 py-2">Email</th>
                            <th className="border border-gray-300 px-4 py-2">Phone Number</th>
                            <th className="border border-gray-300 px-4 py-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {patients.map((patient: any) => (
                            <tr key={patient.id}>
                                <td className="border border-gray-300 px-4 py-2">{`${patient.first_name} ${patient.last_name}`}</td>
                                <td className="border border-gray-300 px-4 py-2">{patient.email}</td>
                                <td className="border border-gray-300 px-4 py-2">{patient.phone_number}</td>
                                <td className="border border-gray-300 px-4 py-2">
                                    <button
                                        onClick={() => handleDeletePatient(patient.id)}
                                        className="text-red-500 hover:text-red-700"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                        </svg>
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div> 
    )
}
