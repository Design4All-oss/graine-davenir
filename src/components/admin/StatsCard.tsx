"use client";

import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface StatsCardProps {
    title: string;
    value: string | number;
    subtext?: string;
    icon: LucideIcon;
    variant: "blue" | "green" | "orange" | "red";
    className?: string;
    delay?: number;
}

const variants = {
    blue: "bg-[#0EA5E9]", // Sky-500 like
    green: "bg-[#10B981]", // Emerald-500 like
    orange: "bg-[#F59E0B]", // Amber-500 like
    red: "bg-[#EF4444]", // Red-500 like
};

export function StatsCard({
    title,
    value,
    subtext,
    icon: Icon,
    variant,
    className,
    delay = 0
}: StatsCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.05, y: -5, boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)" }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className={cn(
                "relative overflow-hidden rounded-2xl p-6 text-white shadow-lg",
                variants[variant],
                "hover:shadow-xl transition-shadow duration-300",
                className
            )}
        >
            <div className="relative z-10 flex items-center justify-between gap-4">
                {/* Icon Box */}
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                    <Icon className="h-6 w-6 text-white" />
                </div>

                {/* Content */}
                <div className="flex flex-col items-end text-right">
                    <span className="text-3xl font-bold tracking-tight">{value}</span>
                    <span className="text-sm font-medium text-white/90">{title}</span>
                    {subtext && (
                        <span className="mt-1 text-xs text-white/70">
                            {subtext}
                        </span>
                    )}
                </div>
            </div>

            {/* Decorative Circle */}
            <div className="absolute -bottom-6 -right-6 h-32 w-32 rounded-full bg-white/10 blur-2xl pointer-events-none" />
            <div className="absolute top-0 right-0 h-24 w-24 bg-gradient-to-br from-white/10 to-transparent blur-xl pointer-events-none" />
        </motion.div>
    );
}
