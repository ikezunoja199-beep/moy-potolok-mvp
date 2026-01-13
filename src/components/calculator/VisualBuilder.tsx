"use client";

import React, { useRef, useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Lightbulb, Fan, Cylinder } from 'lucide-react';

interface VisualBuilderProps {
    dimensions: { width: number; length: number }; // cm
    onDimensionsChange: (w: number, l: number) => void;
    addons: { spotlights: number; chandeliers: number; pipes: number; ventilation: number };
    onAddonChange: (addons: any) => void;
}

export function VisualBuilder({ dimensions, onDimensionsChange, addons, onAddonChange }: VisualBuilderProps) {
    const [activeTool, setActiveTool] = useState<'none' | 'spotlight' | 'chandelier' | 'pipe' | 'vent'>('none');
    const [items, setItems] = useState<{ x: number, y: number, type: string }[]>([]);

    // Convert dimensions to pixels (Scale fit)
    const MAX_W = 600;
    const scale = Math.min(MAX_W / dimensions.width, 400 / dimensions.length);
    const pxWidth = dimensions.width * scale;
    const pxLength = dimensions.length * scale;

    const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (activeTool === 'none') return;

        // Simple logic: just increment count for MVP, visual placement is bonus
        // Real logic would enable placing the icon at (e.nativeEvent.offsetX, e.nativeEvent.offsetY)
        // We will do placement for "Wow" factor.

        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        if (activeTool === 'spotlight') {
            onAddonChange({ ...addons, spotlights: addons.spotlights + 1 });
            setItems([...items, { x, y, type: 'spotlight' }]);
        }
        if (activeTool === 'chandelier') {
            onAddonChange({ ...addons, chandeliers: addons.chandeliers + 1 });
            setItems([...items, { x, y, type: 'chandelier' }]);
        }
        // Pipes/Vents usually on walls. Simplified to room click for now or edge detection.
        if (activeTool === 'pipe') {
            onAddonChange({ ...addons, pipes: addons.pipes + 1 });
            setItems([...items, { x, y, type: 'pipe' }]);
        }
        if (activeTool === 'vent') {
            onAddonChange({ ...addons, ventilation: addons.ventilation + 1 });
            setItems([...items, { x, y, type: 'vent' }]);
        }
    };

    const handleClear = () => {
        setItems([]);
        onAddonChange({ spotlights: 0, chandeliers: 0, pipes: 0, ventilation: 0 });
    };

    return (
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-slate-800">Конструктор комнаты</h3>
                <div className="flex gap-2">
                    <input
                        type="number"
                        value={dimensions.width}
                        onChange={(e) => onDimensionsChange(Number(e.target.value), dimensions.length)}
                        className="w-20 p-2 border rounded-lg text-sm"
                        placeholder="Ширина"
                    />
                    <span className="text-slate-400 self-center">x</span>
                    <input
                        type="number"
                        value={dimensions.length}
                        onChange={(e) => onDimensionsChange(dimensions.width, Number(e.target.value))}
                        className="w-20 p-2 border rounded-lg text-sm"
                        placeholder="Длина"
                    />
                    <span className="text-slate-400 self-center">см</span>
                </div>
            </div>

            {/* Toolbar */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                <ToolButton
                    active={activeTool === 'spotlight'}
                    onClick={() => setActiveTool('spotlight')}
                    icon={<Lightbulb size={20} />}
                    label="Светильник"
                />
                <ToolButton
                    active={activeTool === 'chandelier'}
                    onClick={() => setActiveTool('chandelier')}
                    icon={<div className="w-5 h-5 rounded-full border-2 border-current" />}
                    label="Люстра"
                />
                <ToolButton
                    active={activeTool === 'pipe'}
                    onClick={() => setActiveTool('pipe')}
                    icon={<Cylinder size={20} />}
                    label="Труба"
                />
                <ToolButton
                    active={activeTool === 'vent'}
                    onClick={() => setActiveTool('vent')}
                    icon={<Fan size={20} />}
                    label="Вытяжка"
                />
                <button onClick={handleClear} className="ml-auto text-xs text-red-500 hover:text-red-700 underline">
                    Сброс
                </button>
            </div>

            {/* Canvas Area */}
            <div className="w-full h-[400px] bg-slate-50 rounded-2xl flex items-center justify-center overflow-hidden border border-slate-200 relative">
                <div
                    onClick={handleCanvasClick}
                    style={{ width: pxWidth, height: pxLength }}
                    className={cn(
                        "bg-white border-2 border-slate-800 shadow-xl relative transition-all duration-500",
                        activeTool !== 'none' && "cursor-crosshair hover:bg-slate-50"
                    )}
                >
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                        <span className="text-4xl font-bold text-slate-200">
                            {((dimensions.width * dimensions.length) / 10000).toFixed(1)} м²
                        </span>
                    </div>

                    {items.map((item, idx) => (
                        <div
                            key={idx}
                            style={{ left: item.x - 10, top: item.y - 10 }}
                            className="absolute animate-in zoom-in duration-300"
                        >
                            {item.type === 'spotlight' && <div className="w-5 h-5 bg-yellow-400 rounded-full shadow-lg border-2 border-white" />}
                            {item.type === 'chandelier' && <div className="w-8 h-8 bg-amber-500 rounded-full shadow-xl border-4 border-white opacity-90" />}
                            {item.type === 'pipe' && <div className="w-4 h-4 bg-slate-600 rounded-sm shadow border border-white" />}
                            {item.type === 'vent' && <div className="w-6 h-6 bg-white border-2 border-slate-300 grid grid-cols-2 gap-px p-px rounded"><div className="bg-slate-200" /><div className="bg-slate-200" /><div className="bg-slate-200" /><div className="bg-slate-200" /></div>}
                        </div>
                    ))}
                </div>
            </div>
            <p className="text-center text-slate-400 text-sm mt-4">
                Нажмите на чертеж, чтобы добавить элементы
            </p>
        </div>
    );
}

function ToolButton({ active, onClick, icon, label }: any) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-xl border transition-all text-sm font-medium min-w-max",
                active ? "bg-slate-800 text-white border-slate-800" : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
            )}
        >
            {icon}
            {label}
        </button>
    )
}
