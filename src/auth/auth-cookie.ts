import type { CookieOptions } from 'express';

export const ACCESS_TOKEN_COOKIE = 'access_token';

export function getAccessTokenCookieOptions(): CookieOptions {
    return {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 24 * 60 * 60 * 1000,
        secure: process.env.NODE_ENV === 'production',
    };
}
