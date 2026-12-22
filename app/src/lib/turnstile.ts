// Public Cloudflare Turnstile site key. Empty means the bot check is hidden
// (local development); pair it with TURNSTILE_SECRET_KEY on the backend.
export const TURNSTILE_SITE_KEY: string = import.meta.env.VITE_TURNSTILE_SITE_KEY || '';
