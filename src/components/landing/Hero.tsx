"use client";

import Link from 'next/link';
import { cn } from '@/lib/utils';
import { ShieldCheck, Sparkles, Crown } from 'lucide-react';

export function Hero() {
    return (
        <section className="py-20 px-4 max-w-7xl mx-auto">
            <div className="text-center mb-12">
                <h1 className="text-4xl md:text-5xl font-extrabold text-slate-800 mb-4">
                    Рассчитайте ваш идеальный потолок
                </h1>
                <p className="text-slate-500 text-lg">
                    Выберите уровень сервиса и получите точную смету за 2 минуты
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Economy Card - Active */}
                <Link href="/calculator" className="group relative block">
                    <div className="h-full bg-white rounded-3xl p-8 transition-all duration-300 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] group-hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] group-hover:-translate-y-1">
                        <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center mb-6 text-blue-600">
                            <ShieldCheck size={24} />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-800 mb-2">Эконом</h3>
                        <p className="text-slate-500 mb-6">Базовые материалы, классический профиль. Идеально для ремонта без излишеств.</p>
                        <ul className="text-sm text-slate-600 space-y-2 mb-8">
                            <li>• ПВХ полотна (White)</li>
                            <li>• Пластиковый профиль</li>
                            <li>• Вставка по периметру</li>
                        </ul>
                        <div className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold text-center group-hover:bg-blue-700 transition-colors">
                            Рассчитать
                        </div>
                    </div>
                </Link>

                {/* Advanced Card - Disabled */}
                <div className="group relative h-full grayscale opacity-60 cursor-not-allowed">
                    <div className="h-full bg-white rounded-3xl p-8 border border-slate-100 shadow-sm relative overflow-hidden">

                        {/* Tooltip */}
                        <div className="absolute inset-0 bg-white/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10 backdrop-blur-sm rounded-3xl">
                            <span className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium">
                                В разработке: Теневые профили и Световые линии
                            </span>
                        </div>

                        <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center mb-6 text-purple-600">
                            <Sparkles size={24} />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-800 mb-2">Продвинутый</h3>
                        <p className="text-slate-500 mb-6">Современные решения. Теневое примыкание, парящие потолки.</p>
                        <div className="w-full py-3 bg-slate-200 text-slate-400 rounded-xl font-semibold text-center">
                            Скоро
                        </div>
                    </div>
                </div>

                {/* Designer Card - Disabled */}
                <div className="group relative h-full grayscale opacity-60 cursor-not-allowed">
                    <div className="h-full bg-white rounded-3xl p-8 border border-slate-100 shadow-sm relative overflow-hidden">

                        {/* Tooltip */}
                        <div className="absolute inset-0 bg-white/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10 backdrop-blur-sm rounded-3xl">
                            <span className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium">
                                В разработке: Бесщелевые системы и Ткань
                            </span>
                        </div>

                        <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center mb-6 text-amber-600">
                            <Crown size={24} />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-800 mb-2">Дизайнерский</h3>
                        <p className="text-slate-500 mb-6">Премиум материалы, сложные конструкции, тканевые полотна Descor.</p>
                        <div className="w-full py-3 bg-slate-200 text-slate-400 rounded-xl font-semibold text-center">
                            Скоро
                        </div>
                    </div>
                </div>

            </div>
        </section>
    );
}
