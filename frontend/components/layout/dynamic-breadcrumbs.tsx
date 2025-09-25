"use client";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { usePathname } from "next/navigation";
import { useUser } from "@/app/providers";

export default function DynamicBreadcrumbs() {
    const pathname = usePathname();
    const { user, loading: userLoading } = useUser(); 

    const breadcrumbItems = pathname.split('/').filter(Boolean).map((path, index, array) => {
        const decodedPath = decodeURIComponent(path);

        let formattedTitle;
        if (decodedPath.includes('|')) {
            formattedTitle = handlePercent7C(decodedPath);
        } else {
            formattedTitle = handleHyphenatedNameWithDateOrUUID(decodedPath);
        }

        // Build the link progressively by joining each segment up to the current index
        const link = '/' + array.slice(0, index + 1).join('/');

        // Debugging output to inspect each breadcrumb item and its link

        return {
            title: formattedTitle,
            link: link
        };
    });

    return breadcrumbItems.length > 0 ? <Breadcrumbs items={breadcrumbItems} /> : null;
}

const handlePercent7C = (path: string): string => {
    const firstPart = path.split('|')[0];
    return formatHyphenatedName(firstPart);
};

const formatHyphenatedName = (name: string): string => {
    return name.split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
};

const handleHyphenatedNameWithDateOrUUID = (path: string): string => {
    const parts = path.split('-');

    const isDate = (part: string) => /^\d{8}$/.test(part);
    const isUUID = (part: string) => /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(part);

    const nameParts = [];
    for (let i = 0; i < parts.length; i++) {
        if (isDate(parts[i]) || isUUID(parts[i])) {
            break;
        }
        nameParts.push(parts[i]);
    }

    return formatHyphenatedName(nameParts.join('-'));
};
