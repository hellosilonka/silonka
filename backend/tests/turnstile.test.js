import test, { afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { verifyTurnstile } from '../middleware/turnstile.js';

const original = process.env.TURNSTILE_SECRET_KEY;
afterEach(() => { mock.restoreAll(); process.env.TURNSTILE_SECRET_KEY = original ?? ''; if (original === undefined) delete process.env.TURNSTILE_SECRET_KEY; });

const run = (body, action = 'contact') => new Promise(resolve => verifyTurnstile(action)({ body, ip: '203.0.113.7' }, {}, resolve));
const cloudflareSays = (result) => mock.method(globalThis, 'fetch', async () => ({ json: async () => result }));

test('turnstile is skipped when no secret key is configured', async () => {
    delete process.env.TURNSTILE_SECRET_KEY;
    const fetchMock = cloudflareSays({ success: false });
    assert.equal(await run({}), undefined);
    assert.equal(fetchMock.mock.callCount(), 0);
});

test('turnstile rejects missing or oversized tokens without calling Cloudflare', async () => {
    process.env.TURNSTILE_SECRET_KEY = 'secret';
    const fetchMock = cloudflareSays({ success: true });
    for (const body of [{}, { turnstileToken: '' }, { turnstileToken: 42 }, { turnstileToken: 'x'.repeat(2049) }]) {
        assert.equal((await run(body)).status, 403);
    }
    assert.equal(fetchMock.mock.callCount(), 0);
});

test('turnstile passes a valid token and sends the secret, token and client IP', async () => {
    process.env.TURNSTILE_SECRET_KEY = 'secret';
    const fetchMock = cloudflareSays({ success: true, action: 'contact' });
    assert.equal(await run({ turnstileToken: 'good' }), undefined);
    assert.deepEqual(JSON.parse(fetchMock.mock.calls[0].arguments[1].body), { secret: 'secret', response: 'good', remoteip: '203.0.113.7' });
});

test('turnstile rejects failed checks and tokens issued for another form', async () => {
    process.env.TURNSTILE_SECRET_KEY = 'secret';
    cloudflareSays({ success: false, 'error-codes': ['invalid-input-response'] });
    assert.equal((await run({ turnstileToken: 'bad' })).status, 403);
    mock.restoreAll();
    cloudflareSays({ success: true, action: 'contact' });
    assert.equal((await run({ turnstileToken: 'reused' }, 'bulk-order')).status, 403);
});

test('turnstile fails closed with 503 when Cloudflare cannot be reached', async () => {
    process.env.TURNSTILE_SECRET_KEY = 'secret';
    mock.method(globalThis, 'fetch', async () => { throw new Error('network down'); });
    mock.method(console, 'error', () => {});
    assert.equal((await run({ turnstileToken: 'any' })).status, 503);
});
