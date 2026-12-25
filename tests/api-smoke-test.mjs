/**
 * tests/api-smoke-test.mjs
 *
 * Automated smoke tests for EzyBot's backend API, validation, privacy guards,
 * CORS policy, and security guarantees (ensures no secret keys leak).
 *
 * Run with:
 *   npm run test:smoke
 */

import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../backend/server.js';

function request(server, { method = 'GET', path = '/', headers = {}, body = null }) {
  return new Promise((resolve, reject) => {
    const address = server.address();
    const payload = body !== null ? JSON.stringify(body) : null;

    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: address.port,
        path,
        method,
        headers: {
          ...(payload
            ? {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload),
              }
            : {}),
          ...headers,
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          let json = null;
          try {
            json = JSON.parse(raw);
          } catch {
            // Leave json as null
          }
          resolve({ status: res.statusCode, headers: res.headers, body: json, raw });
        });
      }
    );

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function runTests() {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));

  let passed = 0;
  async function test(name, fn) {
    try {
      await fn();
      passed += 1;
      console.log(`  PASS  ${name}`);
    } catch (error) {
      console.error(`  FAIL  ${name}`);
      console.error(`        ${error.message}`);
      process.exitCode = 1;
    }
  }

  console.log('\nRunning EzyBot Backend Smoke Tests...\n');

  await test('GET /api/health returns ok and never leaks GEMINI_API_KEY', async () => {
    const res = await request(server, { path: '/api/health' });
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(typeof res.body.aiConfigured, 'boolean');
    assert.equal(res.raw.includes('GEMINI_API_KEY'), false);
    assert.equal(res.raw.includes('AIza'), false);
  });

  await test('GET /api/knowledge-summary returns verified EzyKnot counts and links', async () => {
    const res = await request(server, { path: '/api/knowledge-summary' });
    assert.equal(res.status, 200);
    assert.equal(res.body.brand, 'EzyKnot Careers');
    assert.equal(res.body.courseCount, 11);
    assert.equal(res.body.internshipCount, 9);
    assert.equal(res.body.contact.email, 'info@ezyknotcareers.com');
    assert.ok(res.body.links.rankPredictor.includes('/rank-predictor'));
    assert.ok(res.body.links.verifyCertificate.includes('/verify-certificate'));
  });

  await test('POST /api/chat rejects empty message with 400', async () => {
    const res = await request(server, {
      method: 'POST',
      path: '/api/chat',
      body: { message: '   ' },
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.code, 'EMPTY_MESSAGE');
  });

  await test('POST /api/chat rejects non-string message with 400', async () => {
    const res = await request(server, {
      method: 'POST',
      path: '/api/chat',
      body: { message: 12345 },
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.code, 'INVALID_MESSAGE');
  });

  await test('POST /api/chat rejects overly long message with 400', async () => {
    const res = await request(server, {
      method: 'POST',
      path: '/api/chat',
      body: { message: 'a'.repeat(1005) },
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.code, 'MESSAGE_TOO_LONG');
  });

  await test('POST /api/chat warns and never forwards pasted OTPs', async () => {
    const res = await request(server, {
      method: 'POST',
      path: '/api/chat',
      body: { message: 'My OTP is 482910 please log me in' },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.sensitiveWarning, true);
    assert.equal(res.body.reply.includes('482910'), false);
    assert.ok(res.body.reply.toLowerCase().includes('otp'));
  });

  await test('POST /api/chat warns and never forwards pasted passwords', async () => {
    const res = await request(server, {
      method: 'POST',
      path: '/api/chat',
      body: { message: 'password: SuperSecretPassword123' },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.sensitiveWarning, true);
    assert.equal(res.body.reply.includes('SuperSecretPassword123'), false);
  });

  await test('CORS blocks unauthorized origins with 403', async () => {
    const res = await request(server, {
      method: 'POST',
      path: '/api/chat',
      headers: { Origin: 'https://evil-example.invalid' },
      body: { message: 'Hello' },
    });
    assert.equal(res.status, 403);
    assert.equal(res.body.code, 'CORS_FORBIDDEN');
  });

  await test('CORS allows https://www.ezyknotcareers.com origin', async () => {
    const res = await request(server, {
      method: 'GET',
      path: '/api/health',
      headers: { Origin: 'https://www.ezyknotcareers.com' },
    });
    assert.equal(res.status, 200);
    assert.equal(
      res.headers['access-control-allow-origin'],
      'https://www.ezyknotcareers.com'
    );
  });

  await test('POST /api/chat sets rate limit headers and handles missing API key cleanly', async () => {
    const res = await request(server, {
      method: 'POST',
      path: '/api/chat',
      body: { message: 'Explore Courses', history: [] },
    });
    assert.ok(res.headers['ratelimit-limit'] || res.headers['ratelimit-remaining']);
    // When no real GEMINI_API_KEY is configured in the test environment, expect 503 with clear message
    assert.ok([200, 503, 502].includes(res.status));
    if (res.status === 503) {
      assert.equal(res.body.code, 'API_KEY_NOT_CONFIGURED');
    }
  });

  await test('Unknown route returns 404 JSON', async () => {
    const res = await request(server, { path: '/api/does-not-exist' });
    assert.equal(res.status, 404);
    assert.equal(res.body.code, 'NOT_FOUND');
  });

  server.close();
  console.log(`\nDone: ${passed} tests passed.\n`);
}

runTests().catch((error) => {
  console.error('Smoke test runner crashed:', error);
  process.exit(1);
});
