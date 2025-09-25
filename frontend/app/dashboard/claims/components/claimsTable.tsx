"use client";
import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button"; // Assuming you're using ShadCN's button component
import { ClaimLifecycle, TableSettings } from "@/constants/types";
import { useRouter } from "next/navigation";
import { parseName } from "../fetchers/functions";
import { useUser } from "@/app/providers";
import { LoadingOverlay } from "@/components/LoadingOverlay";

interface TableProps {
  filteredClaims: ClaimLifecycle[];
  tableSettings: TableSettings,
  setTableSettings: React.Dispatch<React.SetStateAction<TableSettings>>; // Type definition for setTableSettings
}

type SortFields =
  | "serviceDate"
  | "patientName"
  | "denied"
  | "totalBilled"
  | "totalRecovered"
  | "totalPatientResponsibility"
  | "totalRemittances"
  | "payerName"
  | "totalPaid"
  | "transactionDate";

const ClaimsTable = ({ filteredClaims, tableSettings, setTableSettings }: TableProps) => {
  const { user, loading: userLoading } = useUser();

  const router = useRouter();

  // Set default values if tableSettings is null
  const currentSortColumn = tableSettings?.sortColumn || "serviceDate";
  const currentSortOrder = tableSettings?.sortOrder || "ASC";
  const currentOffset = tableSettings?.offset || 1;
  const hasMoreRecords = filteredClaims.length > 25

  // Handle sorting and reset pagination to page 1 when sort changes
  const handleSort = (field: SortFields) => {
    if (tableSettings) {
      if (field === currentSortColumn) {
        const newSortDirection = currentSortOrder === "ASC" ? "DESC" : "ASC";
        setTableSettings(prevSettings => ({
          ...prevSettings,
          sortOrder: newSortDirection,
          sortColumn: prevSettings?.sortColumn || "serviceDate", // Ensure sortColumn is set
          offset: prevSettings?.offset || 1, // Ensure offset is set
        } as TableSettings)); // Ensure it matches TableSettings type
      } else {
        setTableSettings(prevSettings => ({
          ...prevSettings,
          sortColumn: field,
          sortOrder: "DESC",
          offset: prevSettings?.offset || 1, // Reset to first page on sort change
        } as TableSettings));
      }
    } else {
      // If tableSettings is null, initialize it with default values
      setTableSettings({
        sortColumn: field,
        sortOrder: "DESC",
        offset: 1, // Start at first page
      });
    }
  };


  // Handle row click
  const handleRowClick = (patientName: string, serviceDate: number, payerName: string) => {
    const formattedPatientName = patientName.replace(/\s+/g, "-").toLowerCase();
    const formattedPayerName = payerName.replace(/\s+/g, "@").toLowerCase();
    router.push(`/dashboard/claims/${formattedPatientName}|${serviceDate}|${formattedPayerName}`);
  };

  // Handle pagination
  const handleNextPage = () => {
    setTableSettings(prevSettings => ({
      ...prevSettings,
      offset: (prevSettings?.offset || 1) + 1,
      sortColumn: prevSettings?.sortColumn || "serviceDate", // Ensure sortColumn is always set
      sortOrder: prevSettings?.sortOrder || "ASC" // Ensure sortOrder is always set
    } as TableSettings)); // Cast to ensure it matches TableSettings type
  };

  const handlePrevPage = () => {
    setTableSettings(prevSettings => ({
      ...prevSettings,
      offset: Math.max((prevSettings?.offset || 1) - 1, 1),
      sortColumn: prevSettings?.sortColumn || "serviceDate", // Ensure sortColumn is always set
      sortOrder: prevSettings?.sortOrder || "ASC" // Ensure sortOrder is always set
    } as TableSettings)); // Cast to ensure it matches TableSettings type
  };

  const getTransactionDate = (lifecycle: ClaimLifecycle) => {
    const latestTransactionDate = Math.max(
      ...lifecycle.claims.map((c) => c.transaction_date)
    );
    const latestClaims = lifecycle.claims.filter(
      (c) => c.transaction_date === latestTransactionDate
    );
    const date = latestClaims[0].transaction_date
    return new Date(
      Number(String(date).slice(0, 4)), // Year as number
      Number(String(date).slice(4, 6)) - 1, // Month as number (0-based)
      Number(String(date).slice(6, 8)) // Day as number
    ).toLocaleDateString()
  }

  return (
    <div>
      {userLoading && <LoadingOverlay />  } 
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead onClick={() => handleSort("serviceDate")}>
              Service Date{" "}
              {currentSortColumn === "serviceDate" && (currentSortOrder === "ASC" ? "↑" : "↓")}
            </TableHead>
            <TableHead onClick={() => handleSort("patientName")}>
              Patient Name{" "}
              {currentSortColumn === "patientName" && (currentSortOrder === "ASC" ? "↑" : "↓")}
            </TableHead>
            <TableHead onClick={() => handleSort("denied")}>
              Ever Denied{" "}
              {currentSortColumn === "denied" && (currentSortOrder === "ASC" ? "↑" : "↓")}
            </TableHead>
            <TableHead onClick={() => handleSort("totalBilled")}>
              Total Billed{" "}
              {currentSortColumn === "totalBilled" && (currentSortOrder === "ASC" ? "↑" : "↓")}
            </TableHead>
            <TableHead onClick={() => handleSort("totalPaid")}>
              Total Paid{" "}
              {currentSortColumn === "totalPaid" && (currentSortOrder === "ASC" ? "↑" : "↓")}
            </TableHead>
            {/* <TableHead onClick={() => handleSort("totalPatientResponsibility")}>
              Patient Responsibility{" "}
              {currentSortColumn === "totalPatientResponsibility" &&
                (currentSortOrder === "ASC" ? "↑" : "↓")}
            </TableHead> */}
            <TableHead onClick={() => handleSort("payerName")}>
              Payer{" "}
              {currentSortColumn === "payerName" && (currentSortOrder === "ASC" ? "↑" : "↓")}
            </TableHead>
            <TableHead onClick={() => handleSort("transactionDate")}>
              Check Date{" "}
              {currentSortColumn === "transactionDate" && (currentSortOrder === "ASC" ? "↑" : "↓")}
            </TableHead>
            <TableHead onClick={() => handleSort("totalRemittances")}>
              Remittances{" "}
              {currentSortColumn === "totalRemittances" && (currentSortOrder === "ASC" ? "↑" : "↓")}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredClaims.map((claim, index) => (
            <TableRow
              key={index}
              onClick={() => handleRowClick(claim.patientName, claim.serviceDate, claim.payerName)}
              className="cursor-pointer hover:bg-gray-100 transition duration-150 ease-in-out"
            >
              <TableCell>
                {new Date(
                  Number(String(claim.serviceDate).slice(0, 4)), // Year as number
                  Number(String(claim.serviceDate).slice(4, 6)) - 1, // Month as number (0-based)
                  Number(String(claim.serviceDate).slice(6, 8)) // Day as number
                ).toLocaleDateString()}
              </TableCell>
              <TableCell>
                <span className={user?.facility === 'Willow Medical Group' ? 'blur-md select-none' :''}>
                  { !userLoading && parseName(claim.patientName)}
                </span>
              </TableCell>
              <TableCell>{claim.denied ? "Yes" : "No"}</TableCell>
              <TableCell>${claim.totalBilled.toFixed(2)}</TableCell>
              <TableCell>${claim.totalPaid.toFixed(2)}</TableCell>
              {/* <TableCell>${claim.totalPatientResponsibility.toFixed(2)}</TableCell> */}
              <TableCell>{claim.payerName}</TableCell>
              <TableCell>{getTransactionDate(claim)}</TableCell>

              <TableCell>{claim.remittances}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Pagination Controls using ShadCN Button */}
      <div className="flex justify-between items-center mt-4">
        <Button onClick={handlePrevPage} disabled={currentOffset === 1}>
          Previous
        </Button>
        <span className="text-sm">
          Page {currentOffset}
        </span>
        <Button onClick={handleNextPage} disabled={!hasMoreRecords}>
          Next
        </Button>
      </div>
    </div>
  );
};

export default ClaimsTable;
