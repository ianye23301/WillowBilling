import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/client';

const supabase = createClient();



/*

Requires:
startDate, endDate, payer

Returns: 

    [ { CPT_Code (Modifier1, Modifier2, etc...): [ {service_line}, {service_line}, {service_line} ] }, 
      
    etc... ]
*/
export async function POST(request: NextRequest) {
    const body = await request.json();
    const { startDate, endDate, payer } = body;

    if (!startDate || !endDate || !payer) {
        return NextResponse.json(
            { error: "Missing required parameters: startDate, endDate, and payer must be provided" },
            { status: 400 }
        );
    }

    // Convert startDate and endDate to YYYYMMDD format
    const formatDate = (dateString: string): string => {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}${month}${day}`;
    };

    const formattedStartDate = formatDate(startDate);
    const formattedEndDate = formatDate(endDate);

    // console.log("Formatted Start date is: ", formattedStartDate); 
    // console.log("Formatted End date is: ", formattedEndDate);

    const { data, error } = await supabase.from('ra_service_lines').select('*').eq('payer_name', payer).gte('service_date', formattedStartDate).lte('service_date', formattedEndDate)

    // // Filter by the CPT codes within the data. The data itself is an array of objects which contain the columns as properties
    // const filteredData = data.filter((item: any) => cptCodes.includes(item.procedure_code));

    // Now group into an array of arrays. Each sub array will contain the CPT code itself (plus all unique modifiers), and that sub-array has all the service lines for that CPT. 
    const groupedData = data?.reduce((acc: { [key: string]: any[] }, service_line: any) => {

        let modifiers = '';
        try {
            modifiers = Array.isArray(service_line.modifiers) && service_line.modifiers.length > 0 ? `(${service_line.modifiers.join(', ')})` : '';
        } catch (error) {
            console.error('Error processing modifiers:', error);
            console.log("Service line is: ", service_line)
            console.log("Modifiers are: ", service_line.modifiers)
            modifiers = '';
        }

        const currentCPT = `${service_line.procedure_code}${modifiers}`; // Stringifying all into the following: CPT_Code (Modifier1, Modifier2, etc...)
        if (!acc[currentCPT]) {
            acc[currentCPT] = [];
        }
        acc[currentCPT].push(service_line);
        return acc;
    }, {});

    /*
    Grouped data should now be in the following format: 
    [ { CPT_Code (Modifier1, Modifier2, etc...): [ {service_line}, {service_line}, {service_line} ] }, 
      
    etc... ]
    */



    if (error) {
        console.error("Error fetching data:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json(groupedData);
}