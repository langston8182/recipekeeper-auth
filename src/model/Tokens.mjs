export class Tokens {
    constructor(raw) {
        this.accessToken = raw.access_token;
        this.idToken = raw.id_token;
        this.refreshToken = raw.refresh_token;
        this.expiresIn = raw.expires_in;
        this.tokenType = raw.token_type;
    }

    toJSON() {
        const payload = {
            access_token: this.accessToken,
            id_token: this.idToken,
            expires_in: this.expiresIn,
            token_type: this.tokenType,
        };
        if (this.refreshToken) {
            payload.refresh_token = this.refreshToken;
        }
        return payload;
    }
}
