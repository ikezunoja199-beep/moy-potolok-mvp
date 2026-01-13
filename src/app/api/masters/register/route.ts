import { NextResponse } from 'next/server';
import { MasterRegistrationSchema } from '@/lib/schemas/master';

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Validate with Zod
        const validation = MasterRegistrationSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: 'Validation Error', details: validation.error.format() },
                { status: 400 }
            );
        }

        const data = validation.data;

        // TODO: DB Insert
        // await prisma.master.create({ data: ... })

        console.log('Registered Master:', data);

        return NextResponse.json({ success: true, masterId: 'mock-id-123' });

    } catch (error) {
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
    }
}
