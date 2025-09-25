// "use client"
// import { useState, useMemo } from "react"
// import { MetricsSection } from "./components/MetricsSection"
// import { SearchAndFilter } from "./components/SearchAndFilter"
// import { PriorAuthTable } from "./components/PriorAuthTable"
// import { BulkActionBar } from "./components/BulkActionBar"
// import { EditSheet } from "./components/EditSheet"
// import { PriorAuthPatient, mockPriorAuthPatients } from "./mock-data"

// export default function PriorAuthorizationPage() {
//   const [patients, setPatients] = useState<PriorAuthPatient[]>(mockPriorAuthPatients)
//   const [selectedRows, setSelectedRows] = useState<string[]>([])
//   const [searchQuery, setSearchQuery] = useState("")
//   const [filters, setFilters] = useState({
//     status: "all",
//     urgency: "all",
//   })
//   const [isEditSheetOpen, setIsEditSheetOpen] = useState(false)
//   const [selectedPatient, setSelectedPatient] = useState<PriorAuthPatient | null>(null)

//   // Your existing filtering logic
//   const filteredPatients = useMemo(() => {
//     // ... your existing filter logic ...
//   }, [patients, searchQuery, filters])

//   return (
//     <div className="space-y-6 p-6">
//       <MetricsSection patients={patients} />
//       <SearchAndFilter 
//         searchQuery={searchQuery}
//         setSearchQuery={setSearchQuery}
//         filters={filters}
//         setFilters={setFilters}
//       />
//       <PriorAuthTable 
//         patients={filteredPatients}
//         selectedRows={selectedRows}
//         onSelectRow={(id, checked) => {
//           setSelectedRows(prev => 
//             checked ? [...prev, id] : prev.filter(rowId => rowId !== id)
//           )
//         }}
//         onSelectAll={handleSelectAll}
//         onEdit={handleEditPatient}
//         setPatients={setPatients}
//       />
//       <BulkActionBar 
//         selectedRows={selectedRows}
//         patients={patients}
//         setPatients={setPatients}
//         setSelectedRows={setSelectedRows}
//       />
//       <EditSheet 
//         isOpen={isEditSheetOpen}
//         onOpenChange={setIsEditSheetOpen}
//         patient={selectedPatient}
//         onPatientChange={handlePatientChange}
//         onSave={handleSaveChanges}
//       />
//     </div>
//   )
// }