"use client"
import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, Send, Edit, AlertCircle, ChevronUp, ChevronDown, X, FileText, ListChecks, Phone, Download } from "lucide-react"
import { toast } from "sonner"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet"
import { MetricCard } from "@/components/cards/metric-card"
import { PriorAuthStatus, PriorAuthPatient, mockPriorAuthPatients } from "./mock-data"
import { EditPatientForm } from "./components/EditPatientForm"
import { getSubmissionType, getSubmissionLabel } from "./functions"
import { PriorAuthTable } from "./components/PriorAuthTable"
import { SearchAndFilter } from "./components/SearchAndFilter"
import { MetricsSection } from "./components/MetricsSection"
import { BulkActionBar } from "./components/BulkActionBar"

interface SortConfig {
  key: keyof PriorAuthPatient | null
  direction: 'asc' | 'desc' | null
}

export default function PriorAuthorizationPage() {
  const [patients, setPatients] = useState<PriorAuthPatient[]>(mockPriorAuthPatients)
  const [selectedRows, setSelectedRows] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [filters, setFilters] = useState({
    status: "all",
    urgency: "all",
  })
  const [sort, setSort] = useState<SortConfig>({
    key: 'prior_auth_due_date',
    direction: 'asc'
  })
  const [isEditSheetOpen, setIsEditSheetOpen] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState<PriorAuthPatient | null>(null)

  // Add stats object
  const stats = {
    dueCount: {
      title: "Due This Week",
      value: patients.filter(p => new Date(p.prior_auth_due_date) <= new Date()).length,
      icon: Clock
    },
    submittedLastWeek: {
      title: "Submitted Last Week",
      value: patients.filter(p => p.prior_auth_status === "submitted").length,
      icon: Send
    },
    approvalRate: {
      title: "Approval Rate",
      value: "85%",
      icon: AlertCircle
    }
  }

  const handleSelectAll = (checked: boolean) => {
    setSelectedRows(checked ? patients.map(p => p.id) : [])
  }

  // Filter and search logic
  const filteredPatients = useMemo(() => {
    let result = patients.filter(patient => {
      const matchesSearch = 
        `${patient.first_name} ${patient.last_name} ${patient.insurance_provider} ${patient.diagnosis_code}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase())

      const matchesStatus = 
        filters.status === "all" || patient.prior_auth_status === filters.status

      const matchesUrgency = 
        filters.urgency === "all" || patient.urgency_level === filters.urgency

      return matchesSearch && matchesStatus && matchesUrgency
    })

    if (sort.key && sort.direction) {
      result = [...result].sort((a, b) => {
        const aVal = a[sort.key!]
        const bVal = b[sort.key!]
        const modifier = sort.direction === 'asc' ? 1 : -1

        if (typeof aVal === 'string' && typeof bVal === 'string') {
          return aVal.localeCompare(bVal) * modifier
        }
        return ((aVal as any) - (bVal as any)) * modifier
      })
    }

    return result
  }, [patients, searchQuery, filters, sort])

  // Add sorting function
  const handleSort = (key: keyof PriorAuthPatient) => {
    setSort(prev => ({
      key,
      direction: 
        prev.key === key && prev.direction === 'asc' 
          ? 'desc' 
          : 'asc'
    }))
  }


  // Add this function to handle editing
  const handleEditPatient = (patient: PriorAuthPatient) => {
    setSelectedPatient(patient)
    setIsEditSheetOpen(true)
  }

  // Update the handleSaveChanges function
  const handleSaveChanges = () => {
    if (!selectedPatient) return
    
    toast.promise(
      // Simulate API call with a delay
      new Promise((resolve) => setTimeout(resolve, 200)),
      {
        loading: 'Saving patient information...',
        success: () => {
          setPatients(prev => prev.map(p => 
            p.id === selectedPatient.id ? selectedPatient : p
          ))
          setIsEditSheetOpen(false)
          return 'Patient information saved successfully!'
        },
        error: 'Failed to save patient information'
      }
    )
  }

  // Add this function to handle patient field changes
  const handlePatientChange = (field: keyof PriorAuthPatient, value: any) => {
    setSelectedPatient(prev => prev ? { ...prev, [field]: value } : null)
  }
  
  return (
    <div className="space-y-6 p-6">
      {/* Metric Cards */}
      <MetricsSection patients = {patients}/>

      {/* Replace the old search and filter section with the new component */}
      <SearchAndFilter 
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filters={filters}
        setFilters={setFilters}
      />

      {/* Prior Auth Table */}
      <PriorAuthTable 
        patients={filteredPatients}
        selectedRows={selectedRows}
        onSelectRow={(id, checked) => {
          setSelectedRows(checked
            ? [...selectedRows, id]
            : selectedRows.filter(rowId => rowId !== id)
          )
        }}
        onSelectAll={handleSelectAll}
        onEdit={handleEditPatient}
        setPatients={setPatients}
        sort={sort}
        onSort={handleSort}
      />

      <BulkActionBar 
        selectedRows={selectedRows}
        patients={patients}
        setPatients={setPatients}
        setSelectedRows={setSelectedRows}
      />

      {/* Edit Sheet */}
      <Sheet open={isEditSheetOpen} onOpenChange={setIsEditSheetOpen}>
        <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit Prior Authorization</SheetTitle>
          </SheetHeader>
          
          {selectedPatient && (
            <EditPatientForm 
              patient={selectedPatient}
              onPatientChange={handlePatientChange}
            />
          )}

          <SheetFooter>
            <Button onClick={handleSaveChanges}>Save Changes</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}
