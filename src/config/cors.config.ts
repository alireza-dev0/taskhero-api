export function getCorsOrigins(): boolean | string | string[] {
    const frontUrl = process.env.FRONT_URL;

    if (!frontUrl) {
        return process.env.NODE_ENV === 'production' ? [] : true;
    }

    const origins = frontUrl
        .split(',')
        .map((url) => url.trim())
        .filter(Boolean);

    if (process.env.NODE_ENV !== 'production') {
        origins.push('http://localhost:3000');
    }

    return [...new Set(origins)];
}
