"use client"
import { useState, useEffect, useMemo } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MoreHorizontal, Filter, ListFilter, Download, Phone, Mail, X, ChevronUp, ChevronDown } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import { PhoneCallSimulation } from "./components/phone-call-simulation"
import { downloadCSV } from "./helpers"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"

// Types
import { SupabaseEnrichedPayment } from "@/constants/database.types.wrapper"
import { createClient } from "@/utils/supabase/client"

interface FilterOptions {
  status: string
  overdueMin: string
  overdueMax: string
  
}

interface SortConfig {
  key: keyof SupabaseEnrichedPayment | null
  direction: 'asc' | 'desc' | null
}


export function PaymentsTable() {
  const supabase = createClient()
  const [selectedRows, setSelectedRows] = useState<string[]>([])
  const [paymentData, setPaymentData] = useState<SupabaseEnrichedPayment[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [filters, setFilters] = useState<FilterOptions>({
    status: "all",
    overdueMin: "",
    overdueMax: "",
  })
  const [activeCall, setActiveCall] = useState<string | null>(null)
  const [sort, setSort] = useState<SortConfig>({
    key: null,
    direction: null
  })
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null)

  // Fetch data with joins
  useEffect(() => {
    const fetchData = async () => {
      const { data, error } = await supabase
        .from('willow_payments')
        .select(`
          *,
          claim:willow_claims(
            *,
            patient:willow_patients(*)
          )
        `)
      
      if (data) {
        setPaymentData(data as SupabaseEnrichedPayment[])
      }
    }

    fetchData()
  }, [])

  // Aggregate patient data
  const aggregatedPatientData = useMemo(() => {
    const patientMap = new Map()

    paymentData.forEach(payment => {
      const patient = payment.claim.patient
      const patientId = patient.id

      if (!patientMap.has(patientId)) {
        patientMap.set(patientId, {
          id: patientId,
          name: `${patient.first_name} ${patient.last_name}`,
          totalDue: 0,
          totalPaid: 0,
          status: 'unpaid' as const,
          phoneNumber: patient.phone_number,
          email: patient.email,
          lastReminded: null,
        })
      }

      const record = patientMap.get(patientId)
      record.totalDue += payment.due_amount || 0
      record.totalPaid += payment.paid_amount || 0
      record.lastReminded = payment.last_reminded || record.lastReminded
      if (record.totalDue <= record.totalPaid) {
        record.status = 'paid'
      }
    })

    return Array.from(patientMap.values())
  }, [paymentData])

  const handleSelectAll = (checked: boolean) => {
    setSelectedRows(checked ? aggregatedPatientData.map(p => p.id) : [])
  }

  const handleSort = (key: keyof SupabaseEnrichedPayment) => {
    setSort(current => {
      if (current.key === key) {
        if (current.direction === 'asc') {
          return { key, direction: 'desc' }
        }
        if (current.direction === 'desc') {
          return { key: null, direction: null }
        }
      }
      return { key, direction: 'asc' }
    })
  }

  const updateLastReminded = async (patientId: string) => {
    const now = new Date().toISOString()
    
    // First get all claims for this patient
    const { data: claims } = await supabase
      .from('willow_claims')
      .select('id')
      .eq('patient_id', patientId)

    if (!claims?.length) return

    // Then update all payments associated with these claims
    const { data, error } = await supabase
      .from('willow_payments')
      .update({ last_reminded: now })
      .in('claim_id', claims.map(claim => claim.id))
      .select(`
        *,
        claim:willow_claims(
          *,
          patient:willow_patients(*)
        )
      `)

    if (error) {
      toast.error('Failed to update reminder timestamp: ' + error.message)
      return
    }

    // Update local state
    setPaymentData(current => 
      current.map(payment => 
        payment.claim.patient_id === patientId
          ? { ...payment, last_reminded: now }
          : payment
      )
    )
  }

  const handleSendEmail = async (patient: { id: string, email: string, name: string }) => {
    return toast.promise(
      fetch('/api/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          patientId: patient.id,
          patientName: patient.name,
          email: patient.email,
        }),
      }).then(async response => {
        if (!response.ok) {
          throw new Error('Failed to send email');
        }
        await updateLastReminded(patient.id);
        return response;
      }),
      {
        loading: 'Sending payment request email...',
        success: 'Payment request email sent successfully',
        error: (error) => `Failed to send payment request email: ${error}`
      }
    );
  };

  const handleMassEmail = async () => {
    const selectedPatients = aggregatedPatientData.filter(p => selectedRows.includes(p.id));
    
    for (const patient of selectedPatients) {
      await handleSendEmail(patient);
    }
    
    setSelectedRows([]);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <Input
          placeholder="Search patients..."
          className="max-w-sm"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <ListFilter className="mr-2 h-4 w-4" />
              Filter
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56 mr-6">
            <div className="p-2 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Status</label>
                <Select
                  value={filters.status}
                  onValueChange={(value) =>
                    setFilters({ ...filters, status: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="unpaid">Unpaid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Overdue Amount Range</label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="Min"
                    value={filters.overdueMin}
                    onChange={(e) =>
                      setFilters({ ...filters, overdueMin: e.target.value })
                    }
                  />
                  <Input
                    type="number"
                    placeholder="Max"
                    value={filters.overdueMax}
                    onChange={(e) =>
                      setFilters({ ...filters, overdueMax: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">
              <Checkbox 
                checked={selectedRows.length === aggregatedPatientData.length}
                onCheckedChange={handleSelectAll}
              />
            </TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Total Due</TableHead>
            {/* <TableHead>Total Paid</TableHead> */}
            <TableHead>Last Reminded</TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>

        {aggregatedPatientData.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                No patient payments currently recorded!
              </TableCell>
            </TableRow>
          ) : (
            aggregatedPatientData.map((patient) => (
              <TableRow
                key={patient.id}
                className={selectedRows.includes(patient.id) ? "bg-purple-50" : ""}
                onClick={() => setSelectedPatientId(patient.id)}
              >
                <TableCell>
                  <Checkbox
                    checked={selectedRows.includes(patient.id)}
                    onCheckedChange={(checked) => {
                      setSelectedRows(checked
                        ? [...selectedRows, patient.id]
                        : selectedRows.filter(id => id !== patient.id)
                      )
                    }}
                  />
                </TableCell>
                <TableCell>{patient.name}</TableCell>
                <TableCell>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    patient.status === "paid" 
                      ? "bg-green-100 text-green-800" 
                      : "bg-red-100 text-red-800"
                  }`}>
                    {(patient.status).charAt(0).toUpperCase() + patient.status.substring(1)}
                  </span>
                </TableCell>
                <TableCell>${patient.totalDue}</TableCell>
                {/* <TableCell>${patient.totalPaid}</TableCell> */}
                <TableCell>{patient.lastReminded ? new Date(patient.lastReminded).toLocaleString('en-US', {
                  month: 'long',
                  day: 'numeric', 
                  year: 'numeric',
                  hour: 'numeric',
                  minute: 'numeric'
                }) : "Never"}</TableCell>
                <TableCell>
                  {activeCall === patient.id ? (
                    <PhoneCallSimulation 
                      patientName={patient.name}
                      phoneNumber={patient.phoneNumber}
                      onComplete={async () => {
                        setActiveCall(null)
                        await updateLastReminded(patient.id)
                        toast.success('Call completed and reminder timestamp updated')
                      }} 
                    />
                  ) : (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <div>
                            <MoreHorizontal className="h-4 w-4" />
                          </div>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setActiveCall(patient.id)}>
                          <Phone className="mr-2 h-4 w-4" />
                          Dispatch Phone Call
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleSendEmail(patient)}>
                          <Mail className="mr-2 h-4 w-4" />
                          Send Email
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </TableCell>
  
              </TableRow>
            ))
          )}


        </TableBody>
      </Table>

      {/* {selectedPatientId && (
        <Sheet open={!!selectedPatientId} onOpenChange={() => setSelectedPatientId(null)}>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Payment Details</SheetTitle>
            </SheetHeader>
            <div className="mt-4">
              {paymentData
                .filter(payment => payment.claim.patient_id === selectedPatientId)
                .map(payment => (
                  <div key={payment.id} className="border-b py-2">
                    <div>Claim Date: {payment.claim.date_of_service}</div>
                    <div>Due Amount: ${payment.due_amount}</div>
                    <div>Paid Amount: ${payment.paid_amount}</div>
                    <div>Status: {payment.status}</div>
                  </div>
                ))}
            </div>
          </SheetContent>
        </Sheet>
      )} */}

      {selectedRows.length > 0 && (
        <BulkActionBar
          selectedCount={selectedRows.length}
          onClear={() => setSelectedRows([])}
          onDownload={() => {
            const selectedPayments = aggregatedPatientData.filter(p => selectedRows.includes(p.id))
            downloadCSV(selectedPayments)
          }}
          onMassCall={() => {
            // Start calls for all selected rows sequentially
            const selectedPayments = aggregatedPatientData.filter(p => selectedRows.includes(p.id))
            let currentIndex = 0

            const processNextCall = () => {
              if (currentIndex < selectedPayments.length) {
                const payment = selectedPayments[currentIndex]
                setActiveCall(payment.id)
                currentIndex++
              } else {
                setActiveCall(null)
                setSelectedRows([])
              }
            }

            processNextCall()
          }}
          onMassEmail={handleMassEmail}
        />
      )}
    </div>
  )
}

const BulkActionBar = ({ 
  selectedCount, 
  onClear, 
  onDownload, 
  onMassCall, 
  onMassEmail 
}: { 
  selectedCount: number
  onClear: () => void
  onDownload: () => void
  onMassCall: () => void
  onMassEmail: () => void
}) => {
  return (
    <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-purple-100 rounded-lg shadow-lg px-4 py-2 flex items-center gap-4">
      <div className="text-sm text-purple-900 font-medium">
        {selectedCount} selected
      </div>
      <div className="h-4 w-px bg-purple-200" />
      <Button variant="ghost" size="sm" onClick={onDownload}>
        <Download className="h-4 w-4 mr-2" />
        Download CSV
      </Button>
      <Button variant="ghost" size="sm" onClick={onMassCall}>
        <Phone className="h-4 w-4 mr-2" />
        Mass Call
      </Button>
      <Button variant="ghost" size="sm" onClick={onMassEmail}>
        <Mail className="h-4 w-4 mr-2" />
        Mass Email
      </Button>
      <Button variant="ghost" size="sm" onClick={onClear}>
        <X className="h-4 w-4" />
      </Button>
    </div>
  )
}

