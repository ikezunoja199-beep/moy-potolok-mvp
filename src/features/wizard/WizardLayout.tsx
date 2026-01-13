"use client";

import { useWizardStore } from "@/store/wizardStore";
import { ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react"; // Иконки

interface Props {
    children: ReactNode; // Внутренность конкретного шага
    title: string;       // Заголовок шага (например "Геометрия")
}

export function WizardLayout({ children, title }: Props) {
    const { currentStep, totalSteps, nextStep, prevStep, mode } = useWizardStore();

    return (
        <div className="flex flex-col h-screen bg-slate-900 text-slate-100">
            {/* 1. ШАПКА (Progress Bar) */}
            <header className="h-16 border-b border-slate-800 flex items-center px-4 justify-between bg-slate-900/50 backdrop-blur-md fixed w-full top-0 z-50">
                <div className="text-orange-500 font-bold text-xl tracking-tighter">
                    MOY<span className="text-white">POTOLOK</span>
                </div>

                {/* Индикатор шагов (точки) */}
                <div className="flex gap-2">
                    {Array.from({ length: totalSteps }).map((_, idx) => {
                        const stepNum = idx + 1;
                        const isActive = stepNum === currentStep;
                        const isCompleted = stepNum < currentStep;

                        return (
                            <div
                                key={idx}
                                className={`h-2 w-8 rounded-full transition-all duration-300 ${isActive ? "bg-orange-500 w-12" :
                                        isCompleted ? "bg-green-500" : "bg-slate-700"
                                    }`}
                            />
                        );
                    })}
                </div>

                <div className="text-xs text-slate-400 border border-slate-700 px-2 py-1 rounded">
                    Режим: <span className="text-white uppercase">{mode}</span>
                </div>
            </header>

            {/* 2. ОСНОВНОЙ КОНТЕНТ (Скроллится) */}
            <main className="flex-1 mt-16 mb-20 overflow-hidden relative">
                <div className="absolute inset-0 flex flex-col">
                    {/* Заголовок этапа */}
                    <div className="p-4 text-center">
                        <h1 className="text-2xl font-light text-white">{title}</h1>
                    </div>

                    {/* Рабочая область (Канвас или Кнопки) */}
                    <div className="flex-1 bg-slate-950 rounded-t-3xl border-t border-slate-800 relative overflow-hidden shadow-2xl">
                        {children}
                    </div>
                </div>
            </main>

            {/* 3. ПОДВАЛ (Кнопки Навигации) */}
            <footer className="h-20 bg-white border-t border-slate-200 fixed bottom-0 w-full flex items-center justify-between px-6 z-50">
                <button
                    onClick={prevStep}
                    disabled={currentStep === 1}
                    className="px-6 py-3 rounded-xl border border-slate-300 text-slate-600 font-medium disabled:opacity-30 flex items-center gap-2 hover:bg-slate-50 transition"
                >
                    <ArrowLeft size={20} />
                    Назад
                </button>

                <button
                    onClick={nextStep}
                    className="px-8 py-3 rounded-xl bg-orange-600 text-white font-bold shadow-lg shadow-orange-500/20 flex items-center gap-2 hover:bg-orange-500 transition active:scale-95"
                >
                    {currentStep === totalSteps ? "Оформить" : "Далее"}
                    {currentStep === totalSteps ? <Check size={20} /> : <ArrowRight size={20} />}
                </button>
            </footer>
        </div>
    );
}