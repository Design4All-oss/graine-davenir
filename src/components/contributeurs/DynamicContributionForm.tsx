"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

export const DynamicContributionForm = dynamic(() => import("./ContributionForm").then(mod => mod.ContributionForm), {
    loading: () => (
        <div className="max-w-3xl mx-auto py-24 px-4 w-full flex flex-col items-center justify-center space-y-4">
            <Loader2 className="h-12 w-12 text-primary animate-spin opacity-20" />
            <p className="text-muted-foreground animate-pulse">Chargement du formulaire...</p>
        </div>
    ),
    ssr: false
});
