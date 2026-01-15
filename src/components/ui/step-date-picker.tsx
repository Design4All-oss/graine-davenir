"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface StepDatePickerProps {
    value?: Date;
    onChange: (date: Date | undefined) => void;
    minYear?: number;
    maxYear?: number;
    onClose?: () => void;
}

type Step = "year" | "month" | "day";

const MONTHS = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
];

export function StepDatePicker({
    value,
    onChange,
    minYear = 1900,
    maxYear = new Date().getFullYear(),
    onClose
}: StepDatePickerProps) {
    const [step, setStep] = React.useState<Step>("year");
    const [selectedYear, setSelectedYear] = React.useState<number | null>(
        value?.getFullYear() || null
    );
    const [selectedMonth, setSelectedMonth] = React.useState<number | null>(
        value ? value.getMonth() : null
    );
    const [selectedDay, setSelectedDay] = React.useState<number | null>(
        value?.getDate() || null
    );

    const years = React.useMemo(() => {
        const yearList = [];
        for (let year = maxYear; year >= minYear; year--) {
            yearList.push(year);
        }
        return yearList;
    }, [minYear, maxYear]);

    const getDaysInMonth = (year: number, month: number) => {
        return new Date(year, month + 1, 0).getDate();
    };

    const handleYearSelect = (year: number) => {
        setSelectedYear(year);
        setStep("month");
    };

    const handleMonthSelect = (month: number) => {
        setSelectedMonth(month);
        setStep("day");
    };

    const handleDaySelect = (day: number) => {
        setSelectedDay(day);
        if (selectedYear !== null && selectedMonth !== null) {
            const date = new Date(selectedYear, selectedMonth, day);
            onChange(date);
            onClose?.();
        }
    };

    const handleBack = () => {
        if (step === "month") {
            setStep("year");
        } else if (step === "day") {
            setStep("month");
        }
    };

    const days = React.useMemo(() => {
        if (selectedYear === null || selectedMonth === null) return [];
        const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);
        return Array.from({ length: daysInMonth }, (_, i) => i + 1);
    }, [selectedYear, selectedMonth]);

    return (
        <div className="p-4 w-[320px]">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                {step !== "year" && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleBack}
                        className="h-8 w-8 p-0"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                )}
                <h3 className="font-semibold text-sm flex-1 text-center">
                    {step === "year" && "Sélectionnez l'année"}
                    {step === "month" && `Sélectionnez le mois (${selectedYear})`}
                    {step === "day" && `Sélectionnez le jour (${MONTHS[selectedMonth!]} ${selectedYear})`}
                </h3>
                {step === "year" && <div className="w-8" />}
            </div>

            {/* Year Selection */}
            {step === "year" && (
                <div className="grid grid-cols-3 gap-2 max-h-[300px] overflow-y-auto">
                    {years.map((year) => (
                        <Button
                            key={year}
                            variant={selectedYear === year ? "default" : "outline"}
                            className="h-10"
                            onClick={() => handleYearSelect(year)}
                        >
                            {year}
                        </Button>
                    ))}
                </div>
            )}

            {/* Month Selection */}
            {step === "month" && (
                <div className="grid grid-cols-3 gap-2">
                    {MONTHS.map((month, index) => (
                        <Button
                            key={month}
                            variant={selectedMonth === index ? "default" : "outline"}
                            className="h-10"
                            onClick={() => handleMonthSelect(index)}
                        >
                            {month.slice(0, 4)}
                        </Button>
                    ))}
                </div>
            )}

            {/* Day Selection */}
            {step === "day" && (
                <div className="grid grid-cols-7 gap-2">
                    {days.map((day) => (
                        <Button
                            key={day}
                            variant={selectedDay === day ? "default" : "outline"}
                            className="h-10 w-10 p-0"
                            onClick={() => handleDaySelect(day)}
                        >
                            {day}
                        </Button>
                    ))}
                </div>
            )}
        </div>
    );
}
