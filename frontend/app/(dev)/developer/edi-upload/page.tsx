'use client';

import { useState } from 'react';
import axios from 'axios';
import { JsonView, allExpanded, darkStyles } from 'react-json-view-lite';
import 'react-json-view-lite/dist/index.css';
import { toast } from "sonner"

export default function EDIUpload() {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [jsonData, setJsonData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files.length > 0) {
            setSelectedFile(event.target.files[0]);
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) return;

        setIsLoading(true);
        const formData = new FormData();
        formData.append('files', selectedFile);

        try {   
            // This will only be for development. We need to switch to AWS for deployment.
            const response = await axios.post(
                '/api/clinsight/edi/json/upload',
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );
            setJsonData(response.data);
            uploadToSupabase(response.data);
        } catch (error) {
            console.error('Error uploading file:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const uploadToSupabase = async (data: any) => {
        // TODO: Implement Supabase upload logic here
        console.log('Uploading to Supabase:', data);
    };

    return (
        <div className="flex flex-col w-full p-6 space-y-4">
            <h1 className="text-2xl font-bold">EDI Upload</h1>
            <input type="file" onChange={handleFileChange} className="border p-2" />
            <button
                onClick={handleUpload}
                disabled={!selectedFile || isLoading}
                className="bg-blue-500 text-white px-4 py-2 rounded disabled:bg-gray-300"
            >
                {isLoading ? 'Uploading...' : 'Upload'}
            </button>
            {jsonData && (
                <div className="mt-4">
                    <h2 className="text-xl font-semibold mb-2">JSON Data:</h2>
                    <div className="border p-4 rounded bg-gray-100 overflow-auto max-h-96">
                        <JsonView
                            data={jsonData}
                            shouldExpandNode={allExpanded}
                            style={darkStyles}
                        />
                    </div>
                </div>
            )}
        </div>
    )
}
