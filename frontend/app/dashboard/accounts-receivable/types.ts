export interface Payment {
  id: string
  name: string
  status: "paid" | "unpaid"
  overdue: number
  balance: number
  totalPaid: number
  nextDueDate: string
  lastReminded: string | null
  phoneNumber: string // Add this field
}
