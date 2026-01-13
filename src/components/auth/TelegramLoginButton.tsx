"use client";

import React, { useEffect, useRef } from 'react';

interface TelegramUser {
    id: number;
    first_name: string;
    username?: string;
    photo_url?: string;
    auth_date: number;
    hash: string;
}

interface TelegramLoginButtonProps {
    botUsername: string;
    onAuth: (user: TelegramUser) => void;
    buttonSize?: 'large' | 'medium' | 'small';
    cornerRadius?: number;
    requestAccess?: boolean;
}

export function TelegramLoginButton({
    botUsername,
    onAuth,
    buttonSize = 'large',
    cornerRadius = 12, // Pillow style
    requestAccess = true,
}: TelegramLoginButtonProps) {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Debug Log
        console.log('[TelegramLoginButton] Bot Username:', botUsername);

        if (!botUsername) {
            console.error('[TelegramLoginButton] Missing bot username');
            return;
        }

        if (!containerRef.current) return;

        // Clear previous content to avoid duplicates on re-render
        containerRef.current.innerHTML = '';

        const script = document.createElement('script');
        script.src = 'https://telegram.org/js/telegram-widget.js?22';
        script.setAttribute('data-telegram-login', botUsername);
        script.setAttribute('data-size', buttonSize);
        if (cornerRadius) script.setAttribute('data-radius', cornerRadius.toString());
        if (requestAccess) script.setAttribute('data-request-access', 'write');
        script.setAttribute('data-userpic', 'false');
        script.setAttribute('data-lang', 'ru'); // Localization

        // Callback function name
        const callbackName = `onTelegramAuth_${Math.random().toString(36).substr(2, 9)}`;
        script.setAttribute('data-onauth', `${callbackName}(user)`);

        // Define global callback
        (window as any)[callbackName] = (user: TelegramUser) => {
            console.log('[TelegramLoginButton] Auth success:', user);
            onAuth(user);
        };

        containerRef.current.appendChild(script);

        return () => {
            // Optional: cleanup global function
            delete (window as any)[callbackName];
        };
    }, [botUsername, buttonSize, cornerRadius, requestAccess, onAuth]);

    if (!botUsername) {
        return (
            <div className="text-red-500 text-sm font-medium bg-red-50 p-3 rounded-xl border border-red-200">
                Error: NEXT_PUBLIC_BOT_USERNAME is missing.
            </div>
        );
    }

    return <div ref={containerRef} className="flex justify-center min-h-[50px] items-center" />;
}
