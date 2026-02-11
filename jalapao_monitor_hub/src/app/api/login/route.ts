import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
    try {
        const { password } = await request.json();
        const systemPassword = process.env.HUB_PASSWORD;

        if (!systemPassword) {
            return NextResponse.json(
                { message: 'Password not configured on server' },
                { status: 500 }
            );
        }

        if (password === systemPassword) {
            // Set a secure session cookie
            const cookieStore = cookies();
            cookieStore.set('auth_session', 'authenticated', {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                maxAge: 60 * 60 * 24 * 7, // 7 days
                path: '/',
            });

            return NextResponse.json({ success: true });
        }

        return NextResponse.json(
            { message: 'Senha incorreta' },
            { status: 401 }
        );
    } catch (error) {
        return NextResponse.json(
            { message: 'Erro interno no servidor' },
            { status: 500 }
        );
    }
}
