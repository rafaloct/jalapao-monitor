import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const session = request.cookies.get('auth_session');

    // Allow:
    // 1. /login page
    // 2. /api/login route
    // 3. Static files and images
    if (
        pathname.startsWith('/login') ||
        pathname.startsWith('/api/login') ||
        pathname.includes('.') ||
        pathname.startsWith('/_next')
    ) {
        return NextResponse.next();
    }

    // Redirect to login if no session
    if (!session) {
        const loginUrl = new URL('/login', request.url);
        return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
        // But we DO want to match the root and other pages
        '/',
    ],
};
