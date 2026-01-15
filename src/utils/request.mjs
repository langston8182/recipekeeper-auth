function getHeaderCaseInsensitive(headers = {}, name) {
    const target = name.toLowerCase();
    for (const key of Object.keys(headers || {})) {
        if (key.toLowerCase() === target) {
            return headers[key];
        }
    }
    return undefined;
}

export function getClientType(event, fallback = null) {
    const fromQuery = event?.queryStringParameters?.client;
    const fromHeader = getHeaderCaseInsensitive(event?.headers, "x-client-type");
    const raw = fromQuery ?? fromHeader;
    if (raw === undefined || raw === null || raw === "") return fallback;
    const normalized = String(raw).trim().toLowerCase();
    if (normalized === "mobile") return "mobile";
    if (normalized === "web") return "web";
    return fallback;
}

export function isMobileClient(event, fallback = "web") {
    return getClientType(event, fallback) === "mobile";
}

export function getBearerToken(event) {
    const header = getHeaderCaseInsensitive(event?.headers, "authorization");
    if (!header) return null;
    const match = header.match(/^bearer\s+(.+)$/i);
    return match ? match[1].trim() : null;
}

export function parseJsonBody(event) {
    if (!event?.body) return null;
    let raw = event.body;
    if (event.isBase64Encoded) {
        try {
            raw = Buffer.from(event.body, "base64").toString("utf8");
        } catch {
            return null;
        }
    }
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

export function getRefreshTokenFromEvent(event) {
    const body = parseJsonBody(event);
    if (body?.refresh_token) return body.refresh_token;
    if (body?.refreshToken) return body.refreshToken;

    const qs = event?.queryStringParameters || {};
    if (qs.refresh_token) return qs.refresh_token;
    if (qs.refreshToken) return qs.refreshToken;

    const headerToken = getHeaderCaseInsensitive(event?.headers, "x-refresh-token");
    if (headerToken) return headerToken;

    return null;
}
