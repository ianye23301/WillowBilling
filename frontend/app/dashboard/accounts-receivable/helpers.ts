import { SupabaseEnrichedPayment } from "@/constants/database.types.wrapper"

type AggregatedPatientData = {
  id: string
  name: string
  totalDue: number
  totalPaid: number
  status: 'paid' | 'unpaid'
  phoneNumber: string
  email: string
  lastReminded: string | null
}

export const downloadCSV = (data: AggregatedPatientData[]) => {
    const headers = ['Patient Name', 'Status', 'Total Due', 'Total Paid', 'Last Reminded', 'Phone Number', 'Email']
    const csvData = data.map(patient => [
      patient.name,
      patient.status,
      patient.totalDue.toFixed(2),
      patient.totalPaid.toFixed(2),
      patient.lastReminded ? new Date(patient.lastReminded).toLocaleString() : 'Never',
      patient.phoneNumber || 'N/A',
      patient.email
    ])
    
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', 'patient-payments.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
}
  


// export const mockPayments: Payment[] = [
//     {
//       id: "1",
//       name: "John Doe",
//       status: "paid",
//       overdue: 0,
//       balance: 1500,
//       totalPaid: 3500,
//       nextDueDate: "2024-04-15",
//       lastReminded: "2024-03-01",
//       phoneNumber: "+14122251447",
//       email: "liu.lawrence45@gmail.com"
//     },
//     {
//       id: "2",
//       name: "Jane Smith",
//       status: "unpaid",
//       overdue: 750,
//       balance: 2000,
//       totalPaid: 1000,
//       nextDueDate: "2024-04-01",
//       lastReminded: null,
//       phoneNumber: "+14122251447",
//       email: "jane.smith@example.com"
//     },
//     {
//       id: "3",
//       name: "Bob Johnson",
//       status: "unpaid",
//       overdue: 1200,
//       balance: 3000,
//       totalPaid: 500,
//       nextDueDate: "2024-03-28",
//       lastReminded: null,
//       phoneNumber: "+14122251447",
//       email: "bob.johnson@example.com"
//     },
//     {
//       id: "4",
//       name: "Alice Brown",
//       status: "paid",
//       overdue: 0,
//       balance: 500,
//       totalPaid: 4500,
//       nextDueDate: "2024-04-30",
//       lastReminded: null,
//       phoneNumber: "+14122251447",
//       email: "alice.brown@example.com"
//     },
//     {
//       id: "5",
//       name: "Charlie Wilson",
//       status: "unpaid",
//       overdue: 300,
//       balance: 1800,
//       totalPaid: 2200,
//       nextDueDate: "2024-04-10",
//       lastReminded: null,
//       phoneNumber: "+14155552675",
//       email: "charlie.wilson@example.com"
//     },
//   ]