"use client";

import dynamic from "next/dynamic";

export const DynamicAdhesionForm = dynamic(() => import("@/components/home/adhesion-form").then(mod => mod.AdhesionForm), {
    loading: () => (
        <div className="max-w-4xl mx-auto py-12 px-4 w-full flex flex-col items-center justify-center space-y-4">
            <div className="h-8 w-64 bg-muted animate-pulse rounded" />
            <div className="h-[400px] w-full bg-muted animate-pulse rounded-xl" />
        </div>
    ),
    ssr: false
});
