import { NextResponse } from 'next/server';
import crypto from 'crypto';

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

export async function POST(request: Request) {
    try {
        if (!BOT_TOKEN) {
            return NextResponse.json({ error: 'Server Config Error' }, { status: 500 });
        }

        const body = await request.json();
        const { hash, ...userData } = body;

        if (!hash || !userData.id) {
            return NextResponse.json({ error: 'Invalid Data' }, { status: 400 });
        }

        // 1. Check Data Freshness (auth_date)
        // Telegram auth_date is unix timestamp (seconds).
        const now = Math.floor(Date.now() / 1000);
        const authDate = userData.auth_date;
        if (now - authDate > 86400) { // 24 hours
            return NextResponse.json({ error: 'Data Expired' }, { status: 401 });
        }

        // 2. Construct Data Check String
        // Sort keys alphabetically
        const keys = Object.keys(userData).sort();

        const dataCheckArr = keys.map(key => `${key}=${userData[key]}`);
        const dataCheckString = dataCheckArr.join('\n');

        // 3. Compute Secret Key
        // SHA256 of bot token
        const secretKey = crypto.createHash('sha256').update(BOT_TOKEN).digest();

        // 4. Compute HMAC
        const hmac = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

        // 5. Compare
        if (hmac !== hash) {
            return NextResponse.json({ error: 'Signature Mismatch' }, { status: 401 });
        }

        // Success! 
        // In a real app, strict session cookie would be set here.
        return NextResponse.json({ success: true, user: userData });

    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Auth failed' }, { status: 500 });
    }
}
