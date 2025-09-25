
export const oneYearAgo = (date: Date) => {
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    return oneYearAgo;
  }

/**
 * Converts a 'YYYYMMDD' formatted number into a Date object.
 * @param serviceDate - The service date in 'YYYYMMDD' format.
 * @returns A Date object representing the service date.
 */
export const parseServiceDate = (serviceDate: number): Date => {
    const serviceDateString = serviceDate.toString();
    const year = parseInt(serviceDateString.substring(0, 4));
    const month = parseInt(serviceDateString.substring(4, 6)) - 1;
    const day = parseInt(serviceDateString.substring(6, 8));
    return new Date(year, month, day);
};


/**
 * Formats a date range into a string representation.
 * @param start - The start date of the range.
 * @param end - The end date of the range.
 * @returns Formatted string representation of the date range.
 */
export const formatRange = (start: Date, end: Date): string => {
    const options: Intl.DateTimeFormatOptions = {
        month: "short",
        day: "numeric",
        year: "numeric",
    };
    return `${start.toLocaleDateString(undefined, options)} - ${end.toLocaleDateString(undefined, options)}`;
};

/**
 * Determines the appropriate time range based on the difference between two dates.
 * @param startDate - The start date of the range.
 * @param endDate - The end date of the range.
 * @returns A string indicating the appropriate time range ('yearly', 'monthly', 'weekly', or 'daily').
 */
export const findRange = (startDate: Date, endDate: Date): string => {
    const daysDifference = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);
    if (daysDifference > 365) return "yearly";
    if (daysDifference > 30) return "monthly";
    if (daysDifference > 7) return "weekly";
    return "daily";
};


/**
 * Formats a date object to a string in 'YYYYMMDD' format.
 * @param date - The date to format.
 * @returns Formatted date string.
 */
export const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const day = date.getDate().toString().padStart(2, "0");
    return `${year}${month}${day}`;
};


import { DateRange } from "@/constants/types";

export function createDateRange(from: Date | string, to: Date | string): DateRange {
const fromDate = new Date(from);
const toDate = new Date(to);

// Ensure 'from' is not later than 'to'
if (fromDate > toDate) {
    throw new Error("'from' date cannot be later than 'to' date");
}

return {
    from: fromDate,
    to: toDate
};
  }


export function dateDifferenceInDays(date1: number, date2: number): number {
    // Convert the date from YYYYMMDD format to a Date object
    const convertToDate = (date: number): Date => {
        const dateString = date.toString();
        const year = parseInt(dateString.substring(0, 4), 10);
        const month = parseInt(dateString.substring(4, 6), 10) - 1; // Months are zero-based
        const day = parseInt(dateString.substring(6, 8), 10);
        return new Date(year, month, day);
    };

    const firstDate = convertToDate(date1);
    const secondDate = convertToDate(date2);

    // Get the time difference in milliseconds and convert it to days
    const timeDiff = Math.abs(secondDate.getTime() - firstDate.getTime());
    const diffInDays = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

    return diffInDays;
}

// Helper function to convert date to YYYYMMDD format
export function date2YYYYMMDD(date: Date) {
    return parseInt(
        date.getFullYear() +
        (date.getMonth() + 1).toString().padStart(2, "0") +
            date.getDate().toString().padStart(2, "0")
        );
    }