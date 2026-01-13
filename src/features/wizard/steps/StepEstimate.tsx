"use client";

import { useWizardStore } from "@/store/wizardStore";
import { calculateEstimate } from "@/features/calculator/utils/pricing";
import { ESTIMATE_OPTIONS } from "@/features/calculator/config/options";
import { Check, ArrowRight, Save, Receipt, Calculator, AlertCircle } from "lucide-react";
import { useMemo } from "react";
import { RoomCanvas } from "@/features/room-designer/components/RoomCanvas";

export function StepEstimate() {
    const {
        vertices,
        items,
        wallProfiles,
        selectedOptions,
        toggleOption,
    } = useWizardStore();

    // Calculate Price
    const breakdown = useMemo(() => {
        return calculateEstimate(vertices, items, selectedOptions);
    }, [vertices, items, selectedOptions]);

    const formatPrice = (p: number) => {
        return new Intl.NumberFormat('ru-RU').format(p);
    };

    const handleNext = () => {
        // Here we would typically save or send data
        alert(`Estimate Saved! Total: ${formatPrice(breakdown.total)} RUB`);
    };

    return (
        <div className="flex h-full w-full bg-slate-50 text-slate-800">
            {/* LEFT PANE: Options Checklist */}
            <div className="w-1/2 p-10 flex flex-col overflow-y-auto border-r border-slate-200">
                <div className="mb-8">
                    <h2 className="text-3xl font-light text-slate-900 mb-2">Настройка расчёта</h2>
                    <p className="text-slate-500">
                        Выберите дополнительные опции для уточнения стоимости работ и материалов.
                    </p>
                </div>

                <div className="space-y-4">
                    {/* Render Options Dynamically */}
                    {['surcharge', 'discount'].map((type) => {
                        const groupTitle = type === 'surcharge' ? 'Дополнительные условия' : 'Скидки и Экономия';
                        const options = ESTIMATE_OPTIONS.filter(o => o.type === type);

                        if (options.length === 0) return null;

                        return (
                            <div key={type} className="mb-6">
                                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">{groupTitle}</h3>
                                <div className="space-y-3">
                                    {options.map(option => {
                                        const isSelected = selectedOptions.includes(option.id);
                                        const percentLabel = option.value > 0 ? `+${Math.round(option.value * 100)}%` : `${Math.round(option.value * 100)}%`;
                                        const badgeColor = option.value > 0 ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700';

                                        return (
                                            <button
                                                key={option.id}
                                                onClick={() => toggleOption(option.id)}
                                                className={`w-full flex items-center p-4 rounded-xl border-2 transition-all text-left group ${isSelected
                                                    ? (type === 'surcharge' ? "border-orange-500 bg-orange-50" : "border-green-500 bg-green-50")
                                                    : "border-slate-200 hover:border-slate-300 bg-white"
                                                    }`}
                                            >
                                                <div className={`w-6 h-6 rounded-full border-2 mr-4 flex-shrink-0 flex items-center justify-center transition-colors ${isSelected
                                                    ? (type === 'surcharge' ? "border-orange-500 bg-orange-500 text-white" : "border-green-500 bg-green-500 text-white")
                                                    : "border-slate-300 text-transparent"
                                                    }`}>
                                                    <Check size={14} strokeWidth={3} />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex justify-between items-center mb-1">
                                                        <span className={`text-lg ${isSelected ? "text-slate-900 font-medium" : "text-slate-600"}`}>
                                                            {option.label}
                                                        </span>
                                                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${badgeColor}`}>
                                                            {percentLabel}
                                                        </span>
                                                    </div>
                                                    {option.description && (
                                                        <p className="text-sm text-slate-400 font-light">{option.description}</p>
                                                    )}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-auto pt-8 text-slate-400 text-sm flex gap-2">
                    <AlertCircle size={16} />
                    <span>Расчёт является предварительным. Точная стоимость фиксируется после замера.</span>
                </div>
            </div>

            {/* RIGHT PANE: Receipt & Total */}
            <div className="w-1/2 p-10 bg-white flex flex-col shadow-xl z-10 relative overflow-y-auto">
                <div className="max-w-md mx-auto w-full flex flex-col">

                    {/* MINI MAP */}
                    <div className="mb-8">
                        <div className="h-64 w-full bg-slate-100 rounded-lg overflow-hidden border border-slate-200 relative pointer-events-none">
                            <RoomCanvas
                                vertices={vertices}
                                items={items}
                                wallProfiles={wallProfiles}
                                readOnly={true}
                                onVerticesChange={() => { }}
                                onWallSelect={() => { }}
                                snapToGrid={false}
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3 mb-8 text-slate-900">
                        <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-600">
                            <Receipt size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold">Смета проекта</h2>
                            <p className="text-slate-500 text-sm">Итоговый расчёт стоимости</p>
                        </div>
                    </div>

                    {/* Breakdown List */}
                    <div className="space-y-4 mb-8">
                        {/* Base Rows */}
                        <div className="flex justify-between items-baseline border-b border-dashed border-slate-200 pb-2">
                            <span className="text-slate-600">Площадь потолка ({breakdown.areaSqM} м²)</span>
                            <span className="font-medium text-slate-900">{formatPrice(breakdown.baseMaterialCost)} ₽</span>
                        </div>
                        <div className="flex justify-between items-baseline border-b border-dashed border-slate-200 pb-2">
                            <span className="text-slate-600">Периметр ({breakdown.perimeterM} м)</span>
                            <span className="font-medium text-slate-900">{formatPrice(breakdown.baseWorkCost)} ₽</span>
                        </div>
                        <div className="flex justify-between items-baseline border-b border-dashed border-slate-200 pb-2">
                            <span className="text-slate-600">Аксессуары и свет ({items.length} шт)</span>
                            <span className="font-medium text-slate-900">{formatPrice(breakdown.itemsCost)} ₽</span>
                        </div>

                        {/* Modifiers List */}
                        {breakdown.modifiers.length > 0 && (
                            <div className="pt-4 space-y-2">
                                {breakdown.modifiers.map(mod => (
                                    <div key={mod.id} className={`flex justify-between items-baseline text-sm ${mod.amount > 0 ? "text-orange-600" : "text-green-600"}`}>
                                        <span>{mod.label}</span>
                                        <span className="font-bold">
                                            {mod.amount > 0 ? "+" : ""}{formatPrice(mod.amount)} ₽
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Total */}
                    <div className="mt-auto bg-slate-900 text-white p-6 rounded-2xl shadow-lg">
                        <div className="flex justify-between items-center mb-2 opacity-70 text-sm">
                            <span>Итого к оплате</span>
                            <span>С учетом всех скидок</span>
                        </div>
                        <div className="text-5xl font-bold tracking-tight mb-6">
                            {formatPrice(breakdown.total)} <span className="text-2xl font-normal text-slate-400">₽</span>
                        </div>
                        <button
                            onClick={handleNext}
                            className="w-full py-4 bg-orange-500 hover:bg-orange-400 text-white rounded-xl font-bold text-lg shadow-lg shadow-orange-900/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                        >
                            <Save size={20} />
                            <span>Сохранить расчёт</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
