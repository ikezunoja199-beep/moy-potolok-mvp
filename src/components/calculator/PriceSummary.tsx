import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { formatRub } from '@/lib/utils';
import { CalculationResult } from '@/lib/calculators/types';
import { Loader2, X } from 'lucide-react';
import { TelegramLoginButton } from '@/components/auth/TelegramLoginButton';

interface PriceSummaryProps {
    loading: boolean;
    result: CalculationResult | null;
    onSave: () => void;
    attemptsLeft: number;
}

export function PriceSummary({ loading, result, onSave, attemptsLeft }: PriceSummaryProps) {
    const searchParams = useSearchParams();
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [user, setUser] = useState<any>(null);

    // Initial check for existing session
    useEffect(() => {
        const stored = localStorage.getItem('telegram_user');
        if (stored) {
            setUser(JSON.parse(stored));
        }

        if (searchParams.get('action') === 'login') {
            setShowAuthModal(true);
        }
    }, [searchParams]);

    const handleSaveClick = () => {
        if (!result) return;
        if (user) {
            onSave();
            return;
        }
        setShowAuthModal(true);
    };

    const handleAuthSuccess = async (telegramUser: any) => {
        try {
            const res = await fetch('/api/auth/telegram', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(telegramUser)
            });

            if (res.ok) {
                const data = await res.json();

                // Persist State
                localStorage.setItem('telegram_user', JSON.stringify(data.user));
                window.dispatchEvent(new Event('auth-update')); // Notify Header

                setUser(data.user);
                setShowAuthModal(false);
                onSave();
                alert(`Добро пожаловать, ${data.user.first_name}! Расчет сохранен.`); // Localization
            } else {
                alert("Ошибка авторизации. Попробуйте еще раз.");
            }
        } catch (e) {
            console.error(e);
            alert("Произошла ошибка сети.");
        }
    };

    if (loading || !result) {
        return (
            <div className="bg-white rounded-3xl p-8 shadow-lg border border-slate-100 flex items-center justify-center min-h-[400px]">
                <Loader2 className="animate-spin text-blue-600" size={32} />
            </div>
        )
    }

    return (
        <>
            <div className="bg-white rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-slate-100 sticky top-24">
                <h2 className="text-2xl font-bold text-slate-800 mb-6">Расчет потолка: Санузел (Эконом)</h2>

                <div className="space-y-4 mb-8">
                    {result.breakdown.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-slate-600">
                            <span>{item.label}</span>
                            <span className="font-medium">{formatRub(item.value)}</span>
                        </div>
                    ))}
                </div>

                <div className="border-t border-slate-100 pt-6 mb-8">
                    <div className="flex justify-between items-end mb-2">
                        <span className="text-slate-500">Итого к оплате</span>
                        <span className="text-4xl font-extrabold text-blue-600">{formatRub(result.totalPrice)}</span>
                    </div>
                    {result.minOrderApplied && (
                        <p className="text-xs text-amber-500 text-right">
                            *Применен минимальный заказ
                        </p>
                    )}
                    <p className="text-xs text-slate-500 mt-2 text-center bg-slate-50 p-2 rounded-lg">
                        В базу 8000₽ включено: до 9м², 4 точки/1 люстра и 2 трубы
                    </p>
                </div>

                <button
                    onClick={handleSaveClick}
                    className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-lg shadow-lg shadow-blue-200 transition-all active:scale-95"
                >
                    Сохранить и вызвать
                </button>

                <div className="mt-4 text-center">
                    <p className="text-xs text-slate-400">
                        Осталось бесплатных расчетов: {attemptsLeft}
                    </p>
                </div>
            </div>

            {/* Auth Modal */}
            {showAuthModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl relative">
                        <button
                            onClick={() => setShowAuthModal(false)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
                        >
                            <X size={20} />
                        </button>

                        <h3 className="text-xl font-bold text-center mb-2 text-slate-800">Сохранить расчет?</h3>
                        <p className="text-slate-500 text-center text-sm mb-6">
                            Авторизуйтесь через Telegram, чтобы мы могли сохранить вашу смету и подобрать мастеров.
                        </p>

                        <div className="flex justify-center mb-4">
                            <TelegramLoginButton
                                botUsername={process.env.NEXT_PUBLIC_BOT_USERNAME || 'CeilingMVPBot'}
                                onAuth={handleAuthSuccess}
                            />
                        </div>

                        <p className="text-xs text-center text-slate-400">
                            Мы не рассылаем спам.
                        </p>
                    </div>
                </div>
            )}
        </>
    );
}
