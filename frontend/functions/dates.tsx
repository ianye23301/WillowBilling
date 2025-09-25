// Helper function to convert date to YYYYMMDD format
export function date2YYYYMMDD(date?: Date) {
    if (!date){
        return 0
    }
    return parseInt(
        date.getFullYear() +
        (date.getMonth() + 1).toString().padStart(2, "0") +
            date.getDate().toString().padStart(2, "0")
        );
    }

export const createDateFromYYYYMMDD = (dateStr: string): Date => {
    const year = parseInt(dateStr.slice(0, 4), 10); // Extract the year
    const month = parseInt(dateStr.slice(4, 6), 10) - 1; // Extract the month (0-based for JS Date)
    const day = parseInt(dateStr.slice(6, 8), 10); // Extract the day
    return new Date(year, month, day); // Return a Date object
};


export const createDateFromYYYYMMDDNumber = (dateNum: number): Date => {
    const dateStr = dateNum.toString()
    const year = parseInt(dateStr.slice(0, 4), 10); // Extract the year
    const month = parseInt(dateStr.slice(4, 6), 10) - 1; // Extract the month (0-based for JS Date)
    const day = parseInt(dateStr.slice(6, 8), 10); // Extract the day
    return new Date(year, month, day); // Return a Date object
};