import React from 'react';
import { cn, formatRub } from '@/lib/utils';
import { AlertTriangle, Trash2, Sparkles, Shield } from 'lucide-react';

interface AdjustmentPanelProps {
    values: {
        noWarranty: boolean;
        selfCleaning: boolean;
        vacuum: boolean;
        wallProtection: boolean;
    };
    onChange: (key: string, value: boolean) => void;
    area: number;
    perimeter: number;
}

export function AdjustmentPanel({ values, onChange, area, perimeter }: AdjustmentPanelProps) {
    return (
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 mb-8">
            <h3 className="text-xl font-bold text-slate-800 mb-6">Оптимизация сметы</h3>

            <div className="space-y-4">
                {/* No Warranty */}
                <label className={cn(
                    "flex items-start gap-4 p-4 rounded-xl border transition-all cursor-pointer",
                    values.noWarranty ? "border-red-200 bg-red-50" : "border-slate-100 hover:border-slate-200"
                )}>
                    <input
                        type="checkbox"
                        checked={values.noWarranty}
                        onChange={(e) => onChange('noWarranty', e.target.checked)}
                        className="mt-1 w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                            <span className="font-semibold text-slate-700">Отказ от гарантии</span>
                            <span className="text-green-600 font-bold">-3 000 ₽</span>
                        </div>
                        {values.noWarranty && (
                            <div className="flex items-center gap-2 text-red-600 text-sm mt-1">
                                <AlertTriangle size={16} />
                                <span>Без договора. Риски на заказчике.</span>
                            </div>
                        )}
                    </div>
                </label>

                {/* Self Cleaning */}
                <label className={cn(
                    "flex items-start gap-4 p-4 rounded-xl border transition-all cursor-pointer",
                    values.selfCleaning ? "border-amber-200 bg-amber-50" : "border-slate-100 hover:border-slate-200"
                )}>
                    <input
                        type="checkbox"
                        checked={values.selfCleaning}
                        onChange={(e) => onChange('selfCleaning', e.target.checked)}
                        className="mt-1 w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                            <span className="font-semibold text-slate-700">Уберу мусор сам</span>
                            <span className="text-green-600 font-bold">-500 ₽</span>
                        </div>
                        {values.selfCleaning && (
                            <div className="flex items-center gap-2 text-amber-600 text-sm mt-1">
                                <Trash2 size={16} />
                                <span>Мастер оставит мусор в мешках.</span>
                            </div>
                        )}
                    </div>
                </label>

                {/* Vacuum */}
                <label className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 hover:border-slate-200 transition-all cursor-pointer">
                    <input
                        type="checkbox"
                        checked={values.vacuum}
                        onChange={(e) => onChange('vacuum', e.target.checked)}
                        className="mt-1 w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                            <span className="font-semibold text-slate-700">Чистый монтаж (пылесос)</span>
                            <span className="text-slate-900 font-bold">
                                +{formatRub(Math.ceil(area / 15) * 500)}
                            </span>
                        </div>
                        <div className="text-slate-500 text-sm flex gap-2 items-center">
                            <Sparkles size={16} />
                            <span>500₽ за каждые 15м²</span>
                        </div>
                    </div>
                </label>

                {/* Wall Protection */}
                <label className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 hover:border-slate-200 transition-all cursor-pointer">
                    <input
                        type="checkbox"
                        checked={values.wallProtection}
                        onChange={(e) => onChange('wallProtection', e.target.checked)}
                        className="mt-1 w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                            <span className="font-semibold text-slate-700">Защита стен</span>
                            <span className="text-slate-900 font-bold">
                                +{formatRub(perimeter * 200)}
                            </span>
                        </div>
                        <div className="text-slate-500 text-sm flex gap-2 items-center">
                            <Shield size={16} />
                            <span>Микропленка. 200₽ за погонный метр.</span>
                        </div>
                    </div>
                </label>
            </div>
        </div>
    );
}
