"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

export function Header() {
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        // Initial check
        const stored = localStorage.getItem('telegram_user');
        if (stored) {
            setUser(JSON.parse(stored));
        }

        // Listen for updates from other components (like PriceSummary)
        const handleAuthUpdate = () => {
            const updated = localStorage.getItem('telegram_user');
            if (updated) {
                setUser(JSON.parse(updated));
            }
        };

        window.addEventListener('auth-update', handleAuthUpdate);
        return () => window.removeEventListener('auth-update', handleAuthUpdate);
    }, []);

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
                <Link href="/" className="text-xl font-bold text-slate-800">
                    Ceiling Service
                </Link>

                <nav className="flex gap-4 items-center">
                    <Link href="/masters" className="text-sm font-medium hover:text-blue-600">
                        Найти мастера
                    </Link>

                    {user ? (
                        <Link href="/profile" className="text-sm font-medium bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-lg text-slate-800 transition-colors">
                            Личный кабинет
                        </Link>
                    ) : (
                        <Link href="/calculator?action=login" className="text-sm font-medium hover:text-blue-600">
                            Войти
                        </Link>
                    )}
                </nav>
            </div>
        </header>
    );
}
