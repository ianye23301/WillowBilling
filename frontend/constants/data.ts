import { NavItem } from "./types";
import { date2YYYYMMDD } from "@/functions/dates";

export const navItems: NavItem[] = [
    {
        title: "Dashboard",
        href: "/dashboard",
        icon: "dashboard",
        label: "dashboard",
    },
    {
        title: "Analytics",
        icon: "analytics",
        label: "analytics",
        children: [
            {
                title: "Revenue",
                href: "/dashboard/revenue",
                icon: "revenue",
                label: "revenue",
            },
            {
                title: "Denials",
                href: "/dashboard/denials",
                icon: "denials",
                label: "denials",
            },
            {
                title: "Payers",
                href: "/dashboard/payers",
                icon: "payers",
                label: "payers",
            },
            {
                title: "Payer Matrix",
                href: "/dashboard/payer-matrix",
                icon: "matrix",
                label: "payer matrix",
            },
        ],
    },
    {
        title: "Claims",
        href: "/dashboard/claims",
        icon: "claim",
        label: "claims",
    },
    {
        title: "Underpayments",
        href: "/dashboard/underpayments",
        icon: "underpayments",
        label: "underpayments",
    },
    { 
        title: "A / R",
        href: "/dashboard/accounts-receivable",
        icon: "accounts_receivable",
        label: "accounts-receivable"
    },  
    // {
    //     title: "Automations",
    //     icon: "automations",
    //     label: "automations",
    //     children: [
    //         {
    //             title: "Prior Auth",
    //             href: "/dashboard/prior-authorization",
    //             icon: "priorAuth",
    //             label: "prior-authorization",
    //         },
    //     ]
    // }
];



export const demoNavItems: NavItem[] = [
    {
        title: "Dashboard",
        href: "/dashboard",
        icon: "dashboard",
        label: "dashboard",
    },
    {
        title: "Analytics",
        icon: "analytics",
        label: "analytics",
        children: [
            {
                title: "Revenue",
                href: "/dashboard/revenue",
                icon: "revenue",
                label: "revenue",
            },
            {
                title: "Denials",
                href: "/dashboard/denials",
                icon: "denials",
                label: "denials",
            },
            {
                title: "Payers",
                href: "/dashboard/payers",
                icon: "payers",
                label: "payers",
            },
            {
                title: "Payer Matrix",
                href: "/dashboard/payer-matrix",
                icon: "matrix",
                label: "payer matrix",
            },
        ],
    },
    {
        title: "Claims",
        href: "/dashboard/claims",
        icon: "claim",
        label: "claims",
    },
    {
        title: "Underpayments",
        href: "/dashboard/underpayments",
        icon: "underpayments",
        label: "underpayments",
    },
    { 
        title: "A / R",
        href: "/dashboard/accounts-receivable",
        icon: "accounts_receivable",
        label: "accounts-receivable"
    },
    {
        title: "Manage Denials",
        href: "/dashboard/denials-management",
        icon: "denied",
        label: "denials-management",
    },
];

export const defaultInitialDate = 20200101;
export const defaultEndDate = date2YYYYMMDD(new Date());
