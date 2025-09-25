"use client";
import { ColumnDef } from "@tanstack/react-table";
import { HelpCircle, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Copy, Send, ArrowUpDown, NotebookTabs } from "lucide-react";
import BlurredText from "@/components/blurred-text";
import { toast } from "sonner";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
  } from "@/components/ui/drawer"
  import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
  } from "@/components/ui/tooltip"

export type Claim = {
  id: string;
  stage: string;
  patientName: string;
  payer: string;
  dateOfService: Date;
  charge: number;
  provider: string;
};

export type Log = {
  id: string;
  stage: string;
  patientName: string;
  payer: string;
  dateOfService: Date;
  charge: number;
  provider: string;
  action:
    | "submitted-claim"
    | "received-superbill"
    | "received-claim-response"
    | "appealed-denial";
  response?: { type: "clearinghouse" | "payer"; notes: string };
  note?: string;
  timestamp: Date;
};

import { SupabaseLog, SupabaseEnrichedLog } from "@/constants/database.types.wrapper";

export const columns: ColumnDef<SupabaseEnrichedLog>[] = [
    {
        accessorKey: "note", 
        header: ( {column} ) => {
            return <div className = "text-[#8271EB]">Notes</div>
        },
        cell: ({ row }) => {
            return <div>
                { row.original.note ? 

                <TooltipProvider delayDuration = {0.3} >
                    <Tooltip>
                        <TooltipTrigger>
                            <Button variant = "ghost" className = "h-8 w-8 p-0">
                                <div className = "text-[#8271EB]">
                                    <NotebookTabs className = "h-4 w-4" />
                                </div>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent className = "max-w-[200px]" side = "right">
                            <p>{row.original.note}</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>

                // <Drawer direction = "right">

                //     <DrawerTrigger asChild> 
                //         <Button variant = "ghost" className = "h-8 w-8 p-0"> 
                //             <div className = "text-[#8271EB]">
                //             <NotebookTabs className = "h-4 w-4" />
                //             </div>
                //         </Button>
                //     </DrawerTrigger>

                //     <DrawerContent className="h-screen top-0 right-0 left-auto mt-0 w-[500px] rounded-none">
                //         <DrawerHeader>
                //             <DrawerTitle>Notes</DrawerTitle>
                //             <DrawerDescription>
                //                 {row.original.note}
                //             </DrawerDescription>
                //         </DrawerHeader>
                //         <DrawerFooter>
                //             <DrawerClose>
                //                 <div className = "flex justify-center">
                //                 <Button variant = "outline">
                //                     Close
                //                 </Button>

                //                 </div>

                //             </DrawerClose>
                //         </DrawerFooter>
                //     </DrawerContent>
                // </Drawer>
                
                // <div className = "text-[#8271EB]">
                //     <NotebookTabs className = "mr-2 h-4 w-4" />
                //     {row.original.note}
                // </div>
                
                : "No notes yet."}
            </div>
        }
    },
    {
        accessorKey: "timestamp",
        header: "Log Date",
        cell: ({ row }) => {
            const date = new Date(row.original.transaction_date);
            return <div>
                {date.toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric"
                })} {date.toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "numeric",
                    hour12: true
                })}
            </div>
        }
    },
    {
        accessorKey: "action",
        header: "Performed Action",
        cell: ({ row }) => {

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
        }
    },

  {
    accessorKey: "patient_name",
    header: "Patient Name",
    cell: ({ row }) => {
      const patientName = row.original.claim.patient.first_name + " " + row.original.claim.patient.last_name  as string;
      return <BlurredText text={patientName} />;
    },
  },
  {
    accessorKey: "payer",
    header: "Payer",
    cell: ({ row }) => { 
      return <div>{row.original.claim.payer}</div>
    }
  },
  {
    accessorKey: "dateOfService",
    header: ({ column }) => {
      //   return (
      //     <div className="-ml-4">
      //       <Button
      //         variant="ghost"
      //         onClick={() => {
      //           console.log("Hello");
      //           console.log(column.getIsSorted());
      //           column.toggleSorting(column.getIsSorted() === "desc");
      //         }}
      //       >
      //         Date of Service
      //         <ArrowUpDown className="ml-2 h-4 w-4" />
      //       </Button>
      //     </div>
      //   );
      return <div> Date of Service</div>;
    },
    cell: ({ row }) => {
      const date = new Date(row.getValue("dateOfService"));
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
      console.log(rowA, rowB, columnId);
      const dateA = new Date(rowA.getValue(columnId)).getTime();
      const dateB = new Date(rowB.getValue(columnId)).getTime();
      return dateA - dateB;
    },
  },
  {
    accessorKey: "charge",
    header: "Charge",
    cell: ({ row }) => {
      const charge = row.original.claim.charge;
      return (
        <div>
          {" "}
          {charge.toLocaleString("en-US", {
            style: "currency",
            currency: "USD",
          })}{" "}
        </div>
      );
    },
  },
  {
    accessorKey: "provider",
    header: "Provider",
    cell: ({ row }) => {
      const provider = row.original.claim.provider as string;
      return <BlurredText text={provider} />;
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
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
                navigator.clipboard.writeText(String(row.original.claim.invoice_id ?? ""));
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
