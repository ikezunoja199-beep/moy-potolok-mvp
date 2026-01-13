"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/landing/Header';
import { MasterRegistrationSchema, MasterRegistrationData } from '@/lib/schemas/master';
import { cn } from '@/lib/utils';
import { CheckCircle, ArrowRight, Upload } from 'lucide-react';

export default function MasterRegisterPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState<Partial<MasterRegistrationData>>({
        telegramId: 'mock-tg-123', // Mock ID
        role: 'private',
        tags: {
            hasGasGun: false,
            usesVacuum: false,
            isLegalEntity: false,
            isSolo: true,
            acceptsNoWarranty: false
        }
    });

    const updateForm = (key: string, val: any) => {
        setFormData(prev => {
            if (key.includes('.')) {
                const [parent, child] = key.split('.');
                return { ...prev, [parent]: { ...(prev as any)[parent], [child]: val } };
            }
            return { ...prev, [key]: val };
        });
    };

    const updateTag = (tag: string, val: boolean) => {
        setFormData(prev => ({
            ...prev,
            tags: { ...prev.tags!, [tag]: val }
        }));
    }

    const handleSubmit = async () => {
        // Final Validation
        try {
            const finalData = { ...formData, registrationStep: 3, passportUrl: formData.passportUrl || 'https://example.com/mock.jpg' };
            const res = await fetch('/api/masters/register', {
                method: 'POST',
                body: JSON.stringify(finalData)
            });
            if (res.ok) {
                alert("Регистрация успешна! Ожидайте верификации.");
                router.push('/');
            } else {
                alert("Ошибка регистрации");
            }
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <Header />
            <div className="max-w-xl mx-auto py-12 px-4">

                {/* Progress */}
                <div className="flex justify-between items-center mb-12 relative">
                    <div className="absolute h-1 bg-slate-200 w-full top-1/2 -z-10" />
                    {[1, 2, 3].map(s => (
                        <div key={s} className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all",
                            step >= s ? "bg-blue-600 text-white" : "bg-white text-slate-400 border border-slate-200"
                        )}>
                            {step > s ? <CheckCircle size={20} /> : s}
                        </div>
                    ))}
                </div>

                <div className="bg-white rounded-3xl p-8 shadow-lg border border-slate-100">

                    {/* Step 1: Info */}
                    {step === 1 && (
                        <div className="space-y-6 animate-in hover:fade-in slide-in-from-right-4">
                            <h2 className="text-2xl font-bold text-slate-800">Расскажите о себе</h2>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Ваше имя</label>
                                <input
                                    value={formData.name || ''}
                                    onChange={e => updateForm('name', e.target.value)}
                                    className="w-full p-3 border rounded-xl bg-slate-50"
                                    placeholder="Иван Петров"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">О себе (Био)</label>
                                <textarea
                                    value={formData.bio || ''}
                                    onChange={e => updateForm('bio', e.target.value)}
                                    className="w-full p-3 border rounded-xl bg-slate-50 h-24"
                                    placeholder="Стаж 10 лет, работаю аккуратно..."
                                />
                            </div>
                            <button
                                onClick={() => setStep(2)}
                                disabled={!formData.name}
                                className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 flex justify-center items-center gap-2"
                            >
                                Далее <ArrowRight size={18} />
                            </button>
                        </div>
                    )}

                    {/* Step 2: Skills */}
                    {step === 2 && (
                        <div className="space-y-6 animate-in slide-in-from-right-4">
                            <h2 className="text-2xl font-bold text-slate-800">Навыки и условия</h2>

                            <div className="flex gap-4 p-1 bg-slate-100 rounded-xl">
                                <button
                                    onClick={() => updateForm('role', 'private')}
                                    className={cn("flex-1 py-2 rounded-lg text-sm font-bold transition-all", formData.role === 'private' ? "bg-white shadow" : "text-slate-500")}
                                >
                                    Частный мастер
                                </button>
                                <button
                                    onClick={() => updateForm('role', 'company')}
                                    className={cn("flex-1 py-2 rounded-lg text-sm font-bold transition-all", formData.role === 'company' ? "bg-white shadow" : "text-slate-500")}
                                >
                                    Компания
                                </button>
                            </div>

                            <div className="space-y-3">
                                <TagCheckbox label="Есть газовый пистолет (Gas_Native)" checked={!!formData.tags?.hasGasGun} onChange={(c: boolean) => updateTag('hasGasGun', c)} />
                                <TagCheckbox label="Использую пылесос (Clean_Culture)" checked={!!formData.tags?.usesVacuum} onChange={(c: boolean) => updateTag('usesVacuum', c)} />
                                <TagCheckbox label="Работаю один (Solo_Master)" checked={!!formData.tags?.isSolo} onChange={(c: boolean) => updateTag('isSolo', c)} />
                                <TagCheckbox label="Готов работать без гарантии (No_Warranty_Accepted)" checked={!!formData.tags?.acceptsNoWarranty} onChange={(c: boolean) => updateTag('acceptsNoWarranty', c)} dangerous />
                            </div>

                            <div className="flex gap-4">
                                <button onClick={() => setStep(1)} className="px-6 py-3 text-slate-500 hover:bg-slate-50 rounded-xl font-medium">Назад</button>
                                <button onClick={() => setStep(3)} className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700">Далее</button>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Verification */}
                    {step === 3 && (
                        <div className="space-y-6 animate-in slide-in-from-right-4">
                            <h2 className="text-2xl font-bold text-slate-800">Верификация</h2>
                            <p className="text-slate-500 text-sm">Загрузите фото паспорта для подтверждения личности. Данные шифруются.</p>

                            <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 flex flex-col items-center justify-center text-slate-400 hover:border-blue-400 hover:text-blue-500 transition-colors cursor-pointer bg-slate-50">
                                <Upload size={32} className="mb-2" />
                                <span className="font-medium">Нажмите для загрузки фото</span>
                                <span className="text-xs mt-2">(Для демо, просто нажмите "Завершить")</span>
                            </div>

                            <div className="flex gap-4">
                                <button onClick={() => setStep(2)} className="px-6 py-3 text-slate-500 hover:bg-slate-50 rounded-xl font-medium">Назад</button>
                                <button onClick={handleSubmit} className="flex-1 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 shadow-lg shadow-green-200">
                                    Завершить регистрацию
                                </button>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}

function TagCheckbox({ label, checked, onChange, dangerous }: any) {
    return (
        <label className={cn(
            "flex items-center gap-3 p-4 rounded-xl border cursor-pointer hover:bg-slate-50 transition-all",
            dangerous && checked ? "border-amber-200 bg-amber-50" : "border-slate-100"
        )}>
            <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} className="w-5 h-5 rounded border-slate-300 text-blue-600" />
            <span className={cn("text-slate-700 font-medium", dangerous && "text-amber-800")}>{label}</span>
        </label>
    )
}
