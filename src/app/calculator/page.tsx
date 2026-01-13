"use client";

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { Header } from '@/components/landing/Header';
import { VisualBuilder } from '@/components/calculator/VisualBuilder';
import { RoomControls } from '@/components/calculator/RoomControls';
import { AdjustmentPanel } from '@/components/calculator/AdjustmentPanel';
import { PriceSummary } from '@/components/calculator/PriceSummary';
import { CalculationInput, CalculationResult } from '@/lib/calculators/types';

function CalculatorContent() {
    const [loading, setLoading] = useState(true);
    const [result, setResult] = useState<CalculationResult | null>(null);
    const [attempts, setAttempts] = useState(2); // Mock session limit

    // State
    const [dimensions, setDimensions] = useState({ width: 200, length: 250 });
    const [texture, setTexture] = useState<'matte' | 'satin' | 'gloss'>('matte');
    const [wallType, setWallType] = useState<'concrete' | 'tile' | 'granite'>('concrete');
    const [addons, setAddons] = useState({
        spotlights: 0,
        chandeliers: 0,
        pipes: 0,
        ventilation: 0
    });
    const [adjustments, setAdjustments] = useState({
        noWarranty: false,
        selfCleaning: false,
        vacuum: false,
        wallProtection: false
    });

    const calculate = useCallback(async () => {
        setLoading(true);
        try {
            const area = (dimensions.width * dimensions.length) / 10000;
            const perimeter = ((dimensions.width + dimensions.length) * 2) / 100;

            const input: CalculationInput = {
                room: {
                    area,
                    perimeter,
                    corners: 4, // Simple rect
                    texture,
                    wallType
                },
                addons,
                adjustments
            };

            const res = await fetch('/api/calculate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(input)
            });

            if (!res.ok) throw new Error('Calc Failed');
            const data = await res.json();
            setResult(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [dimensions, texture, wallType, addons, adjustments]);

    // Debounced Effect
    useEffect(() => {
        const timer = setTimeout(() => {
            calculate();
        }, 500);
        return () => clearTimeout(timer);
    }, [calculate]);

    const handleSave = () => {
        if (attempts <= 0) {
            alert("Пожалуйста, авторизуйтесь через Telegram для продолжения (Mock Modal)");
            return;
        }
        setAttempts(p => p - 1);
        alert("Расчет сохранен! (Mock)");
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <Header />

            <main className="container mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold text-slate-800 mb-8">Калькулятор потолков (Эконом)</h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Visual & Controls */}
                    <div className="lg:col-span-2 space-y-6">
                        <RoomControls
                            texture={texture} wallType={wallType}
                            onTextureChange={(v) => setTexture(v as any)}
                            onWallChange={(v) => setWallType(v as any)}
                        />

                        <VisualBuilder
                            dimensions={dimensions}
                            onDimensionsChange={(w, l) => setDimensions({ width: w, length: l })}
                            addons={addons}
                            onAddonChange={setAddons}
                        />

                        <AdjustmentPanel
                            values={adjustments}
                            onChange={(k, v) => setAdjustments(prev => ({ ...prev, [k]: v }))}
                            area={(dimensions.width * dimensions.length) / 10000}
                            perimeter={((dimensions.width + dimensions.length) * 2) / 100}
                        />
                    </div>

                    {/* Right Column: Sticky Summary */}
                    <div className="lg:col-span-1">
                        <PriceSummary
                            loading={loading}
                            result={result}
                            onSave={handleSave}
                            attemptsLeft={attempts}
                        />
                    </div>
                </div>
            </main>
        </div>
    );
}

export default function CalculatorPage() {
    return (
        <Suspense fallback={<div className="p-4 text-center">Loading calculator...</div>}>
            <CalculatorContent />
        </Suspense>
    );
}
