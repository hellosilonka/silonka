import { httpError } from '../utils/http.js';

// Cloudflare Turnstile verification for public forms.
// Set TURNSTILE_SECRET_KEY (server) and VITE_TURNSTILE_SITE_KEY (frontend build)
// from the same Turnstile widget in the Cloudflare dashboard. With no secret key
// set, verification is skipped so local development keeps working.
const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
let warned = false;

export const verifyTurnstile = (action) => async (req, res, next) => {
    try {
        const secret = process.env.TURNSTILE_SECRET_KEY;
        if (!secret) {
            if (!warned) { console.warn('TURNSTILE_SECRET_KEY is not set: form bot protection is disabled.'); warned = true; }
            return next();
        }
        const token = req.body?.turnstileToken;
        if (typeof token !== 'string' || !token || token.length > 2048) throw httpError(403, 'Please complete the security check and try again.');

        let result;
        try {
            const response = await fetch(VERIFY_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ secret, response: token, remoteip: req.ip }),
                signal: AbortSignal.timeout(10000),
            });
            result = await response.json();
        } catch (error) {
            console.error('Turnstile verification failed to reach Cloudflare:', error.message);
            throw httpError(503, 'The security check is temporarily unavailable. Please try again shortly.');
        }

        if (!result?.success || (action && result.action && result.action !== action)) {
            throw httpError(403, 'The security check failed. Please try again.');
        }
        next();
    } catch (error) {
        next(error);
    }
};
