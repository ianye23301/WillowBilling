"use client";
import { ColumnDef } from "@tanstack/react-table";
import { HelpCircle, MoreHorizontal, ChevronUp, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Copy, Send } from "lucide-react";
import { toast } from "sonner";
import BlurredText from "@/components/blurred-text";

import { SupabaseClaim, SupabasePatientAndClaim} from "@/constants/database.types.wrapper"

export const columns: ColumnDef<SupabasePatientAndClaim>[] = [
  {
    accessorKey: "invoice_id",
    header: ({ column }) => (
      <div className="flex items-center">
        Invoice ID
        {column.getIsSorted() === "asc" ? <ChevronUp className="ml-2 h-4 w-4" /> : column.getIsSorted() === "desc" ? <ChevronDown className="ml-2 h-4 w-4" /> : null}
      </div>
    ),
    enableSorting: true,
  },
  {
    accessorKey: "patient_name",
    header: ({ column }) => (
      <div className="flex items-center">
        Patient Name
        {column.getIsSorted() === "asc" ? <ChevronUp className="ml-2 h-4 w-4" /> : column.getIsSorted() === "desc" ? <ChevronDown className="ml-2 h-4 w-4" /> : null}
      </div>
    ),
    cell: ({ row }) => {
      const patient_name = row.original.patient.first_name + " " + row.original.patient.last_name
      return <BlurredText text={patient_name} />;
    },
    enableSorting: true,
  },
  {
    accessorKey: "payer",
    header: ({ column }) => (
      <div className="flex items-center">
        Payer
        {column.getIsSorted() === "asc" ? <ChevronUp className="ml-2 h-4 w-4" /> : column.getIsSorted() === "desc" ? <ChevronDown className="ml-2 h-4 w-4" /> : null}
      </div>
    ),
    enableSorting: true,
  },
  {
    accessorKey: "date_of_service",
    header: ({ column }) => (
      <div className="flex items-center">
        Date of Service
        {column.getIsSorted() === "asc" ? <ChevronUp className="ml-2 h-4 w-4" /> : column.getIsSorted() === "desc" ? <ChevronDown className="ml-2 h-4 w-4" /> : null}
      </div>
    ),
    cell: ({ row }) => {
      const date = new Date(row.getValue("date_of_service"));
      return (
        <div>
          {date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </div>
      );
    },
    sortingFn: (rowA, rowB, columnId) => {
      const dateA = new Date(rowA.getValue(columnId)).getTime();
      const dateB = new Date(rowB.getValue(columnId)).getTime();
      return dateA - dateB;
    },
    enableSorting: true,
  },
  {
    accessorKey: "charge",
    header: ({ column }) => (
      <div className="flex items-center">
        Charge
        {column.getIsSorted() === "asc" ? <ChevronUp className="ml-2 h-4 w-4" /> : column.getIsSorted() === "desc" ? <ChevronDown className="ml-2 h-4 w-4" /> : null}
      </div>
    ),
    cell: ({ row }) => {
      const charge = row.getValue("charge") as number;
      return (
        <div>
          {charge.toLocaleString("en-US", {
            style: "currency",
            currency: "USD",
          })}
        </div>
      );
    },
    enableSorting: true,
  },
  {
    accessorKey: "provider",
    header: ({ column }) => (
      <div className="flex items-center">
        Provider
        {column.getIsSorted() === "asc" ? <ChevronUp className="ml-2 h-4 w-4" /> : column.getIsSorted() === "desc" ? <ChevronDown className="ml-2 h-4 w-4" /> : null}
      </div>
    ),
    cell: ({ row }) => {
      const provider = row.getValue("provider") as string;
      return <BlurredText text={provider} />;
    },
    enableSorting: true,
  },
  {
    accessorKey: "stage",
    header: ({ column }) => (
      <div className="flex items-center">
        Current Stage
        {column.getIsSorted() === "asc" ? <ChevronUp className="ml-2 h-4 w-4" /> : column.getIsSorted() === "desc" ? <ChevronDown className="ml-2 h-4 w-4" /> : null}
      </div>
    ),
    cell: ({ row }) => {
      const stage = row.getValue("stage") as string;
      const color =
        stage === "Denied" ? "#cf3a3a" : "hsl(var(--secondary-foreground))";
        if (row.original.stage === "superbill-received") {
          return <div>Received Superbills</div>
      }
      else if (row.original.stage === "claim-submitted") {
          return <div>Submitted Claims</div>
      }
      else if (row.original.stage === "claim-rejected") {
          return <div>Rejected Claims</div>
      }
      else if (row.original.stage === "claim-denied") {
          return <div>Denied Claims</div>
      }
      else if (row.original.stage === "claim-resubmitted") {
          return <div>Resubmitted Claims</div>
      }
      else if (row.original.stage === "claim-appealed") {
          return <div>Appealed Claims</div>
      }
      else if (row.original.stage === "claim-approved") {
          return <div>Approved Claims</div>
      }
      return <div>Unknown Action</div>
    },
    enableSorting: true,
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const claim = row.original;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <div>
                <MoreHorizontal className="h-4 w-4" />
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => {
                navigator.clipboard.writeText(String(claim.invoice_id));
                toast.success("Invoice ID copied to clipboard");
              }}
            >
              <Copy className="mr-2 h-4 w-4" /> Copy Invoice ID
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                window.open("mailto:support@seewillow.com", "_blank");
              }}
            >
              <Send className="mr-2 h-4 w-4" /> Send Support Ticket
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => toast.error("Sorry! This feature is coming soon.")}
            >
              View Claim
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];