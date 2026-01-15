import { AuthService } from "../service/AuthService.mjs";
import { UserService } from "../service/UserService.mjs";
import { redirect, json } from "../utils/http.mjs";
import { getClientType, isMobileClient } from "../utils/request.mjs";

const TOKEN_RESPONSE_HEADERS = { "Cache-Control": "no-store", Pragma: "no-cache" };

function buildTokenBody(tokens, extra = {}) {
    return { ...(tokens ? tokens.toJSON() : {}), ...extra };
}

export class AuthController {
    static async login(event) {
        const clientType = getClientType(event, "web") || "web";
        const { authorizeUrl, tmpCookie } = await AuthService.buildAuthorizeRedirect(clientType);
        return redirect(authorizeUrl, [tmpCookie]);
    }

    /** @param {any} event */
    static async callback(event) {
        const result = await AuthService.exchangeCodeForTokens(event);
        if (result.error) {
            return json(result.status, { error: result.error, details: result.details });
        }
        const requestedClient = getClientType(event);
        const clientType = requestedClient || result.clientType || "web";
        if (clientType === "mobile") {
            return json(200, buildTokenBody(result.tokens), result.cookiesOut, TOKEN_RESPONSE_HEADERS);
        }
        return redirect(result.redirectTo, result.cookiesOut);
    }

    /** @param {any} event */
    static async refresh(event) {
        const result = await AuthService.refresh(event);
        if (result.error) {
            return json(result.status, { error: result.error, details: result.details });
        }
        const clientType = getClientType(event, "web") || "web";
        if (clientType === "mobile") {
            return json(
                200,
                buildTokenBody(result.tokens, { ok: true }),
                result.cookiesOut,
                TOKEN_RESPONSE_HEADERS
            );
        }
        return json(200, { ok: true }, result.cookiesOut);
    }

    static async logout(event) {
        const { logoutUrl, cookies } = await AuthService.buildLogoutRedirect();
        if (isMobileClient(event, "web")) {
            return json(200, { ok: true, logoutUrl }, cookies);
        }
        return redirect(logoutUrl, cookies);
    }

    static async me(event) {
        try {
            const profile = await UserService.meFromCookies(event);
            return json(200, { authenticated: true, profile });
        } catch (e) {
            return json(401, { authenticated: false, error: e.message || "invalid_token" });
        }
    }
}
