import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { createContributionHandler } from '../supabase/functions/create-contribution/handler.ts';
import { createVerifyContributionHandler } from '../supabase/functions/verify-contribution/handler.ts';
import { createContributionWebhookHandler } from '../supabase/functions/contribution-webhook/handler.ts';

function signHmac(messageOrBuffer, secret) {
  return crypto.createHmac('sha256', secret).update(messageOrBuffer).digest('hex');
}

function createInMemoryDb({
  initialContributions = [],
  initialWebhookEvents = [],
  supportsIdempotencyColumn = true,
  supportsWebhookEventsTable = true,
  onBeforeContributionUpdate = null,
  failNextMarkProcessedCount = 0,
} = {}) {
  const tables = {
    contributions: initialContributions.map((r) => ({ ...r })),
    contribution_webhook_events: initialWebhookEvents.map((r) => ({ ...r })),
  };
  let remainingMarkProcessedFailures = failNextMarkProcessedCount;
  const webhookEventQueries = [];

  function makeQuery(table) {
    let op = 'select';
    let payload = null;
    let filters = [];
    let orRaw = null;
    let orderCol = null;
    let orderAsc = true;
    let maxRows = null;

    const matchRow = (row) => {
      for (const f of filters) {
        const val = row[f.col];
        if (f.type === 'eq' && val !== f.val) return false;
        if (f.type === 'is' && (f.val === null ? val != null : val !== f.val)) return false;
        if (f.type === 'in' && !f.vals.includes(val)) return false;
        if (f.type === 'gte' && !(String(val ?? '') >= String(f.val))) return false;
        if (f.type === 'lte' && !((val ?? 0) <= f.val)) return false;
      }
      if (orRaw) {
        const parts = orRaw.split(',').map((s) => s.trim());
        const anyPass = parts.some((expr) => {
          if (expr === 'razorpay_payment_id.is.null') return row.razorpay_payment_id == null;
          if (expr.startsWith('razorpay_payment_id.eq.')) {
            return row.razorpay_payment_id === expr.slice('razorpay_payment_id.eq.'.length);
          }
          return false;
        });
        if (!anyPass) return false;
      }
      return true;
    };

    const execute = async (expectSingle) => {
      if (table === 'contribution_webhook_events' && !supportsWebhookEventsTable) {
        return {
          data: null,
          error: { code: '42P01', message: 'relation "contribution_webhook_events" does not exist' },
        };
      }

      if (table === 'contributions' && !supportsIdempotencyColumn) {
        const mentionsIdemp =
          filters.some((f) => f.col === 'idempotency_key') ||
          (payload && Object.prototype.hasOwnProperty.call(payload, 'idempotency_key'));
        if (mentionsIdemp) {
          return {
            data: null,
            error: { code: '42703', message: 'column "idempotency_key" does not exist' },
          };
        }
      }

      const rows = tables[table];

      if (op === 'insert') {
        if (table === 'contribution_webhook_events') {
          if (
            rows.some(
              (r) =>
                r.payment_mode === payload.payment_mode && r.event_id === payload.event_id
            )
          ) {
            return { data: null, error: { code: '23505', message: 'duplicate key value' } };
          }
        }
        if (table === 'contributions' && payload.idempotency_key) {
          if (
            rows.some(
              (r) =>
                r.user_id === payload.user_id &&
                r.payment_mode === payload.payment_mode &&
                r.idempotency_key === payload.idempotency_key
            )
          ) {
            return { data: null, error: { code: '23505', message: 'duplicate key value' } };
          }
        }
        const inserted = { created_at: new Date().toISOString(), amount_refunded: 0, ...payload };
        rows.push(inserted);
        return { data: inserted, error: null };
      }

      if (op === 'update') {
        if (table === 'contribution_webhook_events') {
          webhookEventQueries.push({ op: 'update', filters: [...filters], payload: { ...payload } });
          if (remainingMarkProcessedFailures > 0) {
            remainingMarkProcessedFailures -= 1;
            return { data: null, error: { message: 'transient webhook_events update error' } };
          }
        }
        if (table === 'contributions' && onBeforeContributionUpdate) {
          onBeforeContributionUpdate(tables.contributions);
        }
        const matched = rows.filter(matchRow);
        for (const r of matched) {
          Object.assign(r, payload);
        }
        if (expectSingle === 'single') {
          return matched.length === 1
            ? { data: { ...matched[0] }, error: null }
            : { data: null, error: { message: 'Row not found' } };
        }
        if (expectSingle === 'maybeSingle') {
          return { data: matched[0] ? { ...matched[0] } : null, error: null };
        }
        return { data: matched.map((m) => ({ ...m })), error: null };
      }

      // select
      if (table === 'contribution_webhook_events') {
        webhookEventQueries.push({ op: 'select', filters: [...filters] });
      }
      let matched = rows.filter(matchRow);
      if (orderCol) {
        matched = [...matched].sort((a, b) => {
          const av = String(a[orderCol] ?? '');
          const bv = String(b[orderCol] ?? '');
          return orderAsc ? av.localeCompare(bv) : bv.localeCompare(av);
        });
      }
      if (maxRows !== null) {
        matched = matched.slice(0, maxRows);
      }
      if (expectSingle === 'single') {
        return matched.length === 1
          ? { data: { ...matched[0] }, error: null }
          : { data: null, error: { message: 'Row not found' } };
      }
      if (expectSingle === 'maybeSingle') {
        return { data: matched[0] ? { ...matched[0] } : null, error: null };
      }
      return { data: matched.map((m) => ({ ...m })), error: null };
    };

    const builder = {
      select: () => builder,
      insert: (row) => {
        op = 'insert';
        payload = row;
        return execute('none');
      },
      update: (patch) => {
        op = 'update';
        payload = patch;
        return builder;
      },
      eq: (col, val) => {
        filters.push({ type: 'eq', col, val });
        return builder;
      },
      is: (col, val) => {
        filters.push({ type: 'is', col, val });
        return builder;
      },
      in: (col, vals) => {
        filters.push({ type: 'in', col, vals });
        return builder;
      },
      gte: (col, val) => {
        filters.push({ type: 'gte', col, val });
        return builder;
      },
      lte: (col, val) => {
        filters.push({ type: 'lte', col, val });
        return builder;
      },
      or: (expr) => {
        orRaw = expr;
        return builder;
      },
      order: (col, opts) => {
        orderCol = col;
        orderAsc = opts?.ascending !== false;
        return builder;
      },
      limit: (n) => {
        maxRows = n;
        return builder;
      },
      single: () => execute('single'),
      maybeSingle: () => execute('maybeSingle'),
      then: (resolve) => execute('none').then(resolve),
    };

    return builder;
  }

  return {
    tables,
    webhookEventQueries,
    client: {
      auth: {
        getUser: async (jwt) => {
          if (jwt === 'valid-user-1') return { data: { user: { id: 'user-1' } }, error: null };
          if (jwt === 'valid-user-2') return { data: { user: { id: 'user-2' } }, error: null };
          return { data: { user: null }, error: { message: 'Invalid JWT' } };
        },
      },
      from: (table) => makeQuery(table),
    },
  };
}

const TEST_ENV = {
  SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'service-role-mock',
  RAZORPAY_KEY_ID: 'rzp_test_mockkey123',
  RAZORPAY_KEY_SECRET: 'rzp_test_secret_mock',
  RAZORPAY_CONTRIBUTION_WEBHOOK_SECRET: 'webhook_secret_mock',
};

test('Backend create-contribution: enforces auth/Test Mode, deduplicates via Idempotency-Key & window, and marks failed Razorpay drafts without orphan Pending rows', async () => {
  let razorpayCalls = 0;
  let razorpayShouldFail = false;
  let seq = 0;

  const dbState = createInMemoryDb();
  const handler = createContributionHandler({
    getEnv: (name) => TEST_ENV[name],
    createDbClient: () => dbState.client,
    randomUuid: () => `contrib-uuid-${++seq}`,
    fetchImpl: async () => {
      razorpayCalls += 1;
      if (razorpayShouldFail) {
        return new Response(JSON.stringify({ error: 'gateway down' }), { status: 500 });
      }
      const receipt = `contrib-uuid-${seq}`;
      return new Response(
        JSON.stringify({
          id: `order_test_${razorpayCalls}`,
          amount: 10000,
          currency: 'INR',
          receipt,
        }),
        { status: 200 }
      );
    },
  });

  // 1. Live mode rejected server-side with 403
  const liveBlocked = await handler(
    new Request('https://example.supabase.co/functions/v1/create-contribution', {
      method: 'POST',
      headers: {
        Origin: 'https://veera-ai-website.vercel.app',
        Authorization: 'Bearer valid-user-1',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ amount_paise: 10000, payment_mode: 'live' }),
    })
  );
  assert.equal(liveBlocked.status, 403);

  // 2. Failed Razorpay order creation marks draft 'failed' (no orphaned status='created' Pending row)
  razorpayShouldFail = true;
  const failedOrder = await handler(
    new Request('https://example.supabase.co/functions/v1/create-contribution', {
      method: 'POST',
      headers: {
        Origin: 'https://veera-ai-website.vercel.app',
        Authorization: 'Bearer valid-user-1',
        'Content-Type': 'application/json',
        'Idempotency-Key': 'idem-fail-first-001',
      },
      body: JSON.stringify({ amount_paise: 10000, payment_mode: 'test' }),
    })
  );
  assert.equal(failedOrder.status, 502);
  assert.equal(dbState.tables.contributions.length, 1);
  assert.equal(dbState.tables.contributions[0].status, 'failed');
  assert.equal(dbState.tables.contributions[0].razorpay_order_id, undefined);

  // 3. Explicit Idempotency-Key creates once and reuses order cleanly on retry
  razorpayShouldFail = false;
  razorpayCalls = 0;
  const reqOpts = {
    method: 'POST',
    headers: {
      Origin: 'http://localhost:5173',
      Authorization: 'Bearer valid-user-1',
      'Content-Type': 'application/json',
      'Idempotency-Key': 'idem-key-valid-100',
    },
    body: JSON.stringify({ amount_paise: 10000, payment_mode: 'test' }),
  };
  const first = await handler(
    new Request('https://example.supabase.co/functions/v1/create-contribution', reqOpts)
  );
  const firstBody = await first.json();
  assert.equal(first.status, 200);
  assert.equal(firstBody.order_id, 'order_test_1');
  assert.equal(razorpayCalls, 1);

  const retry = await handler(
    new Request('https://example.supabase.co/functions/v1/create-contribution', reqOpts)
  );
  const retryBody = await retry.json();
  assert.equal(retry.status, 200);
  assert.equal(retryBody.order_id, 'order_test_1');
  assert.equal(retryBody.reused, true);
  assert.equal(razorpayCalls, 1);

  // 4. Same Idempotency-Key with a different amount returns 409
  const mismatch = await handler(
    new Request('https://example.supabase.co/functions/v1/create-contribution', {
      ...reqOpts,
      body: JSON.stringify({ amount_paise: 3000, payment_mode: 'test' }),
    })
  );
  assert.equal(mismatch.status, 409);

  // 5. Rapid duplicate submit without Idempotency-Key also reuses recent identical pending order
  const noKeyRetry = await handler(
    new Request('https://example.supabase.co/functions/v1/create-contribution', {
      method: 'POST',
      headers: {
        Origin: 'http://localhost:5173',
        Authorization: 'Bearer valid-user-1',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ amount_paise: 10000, payment_mode: 'test' }),
    })
  );
  const noKeyBody = await noKeyRetry.json();
  assert.equal(noKeyRetry.status, 200);
  assert.equal(noKeyBody.order_id, 'order_test_1');
  assert.equal(noKeyBody.reused, true);
  assert.equal(razorpayCalls, 1);

  // 6. Pre-migration schema without idempotency_key column still succeeds gracefully
  const legacyDb = createInMemoryDb({ supportsIdempotencyColumn: false });
  const legacyHandler = createContributionHandler({
    getEnv: (name) => TEST_ENV[name],
    createDbClient: () => legacyDb.client,
    randomUuid: () => 'legacy-uuid-1',
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          id: 'order_legacy_1',
          amount: 3000,
          currency: 'INR',
          receipt: 'legacy-uuid-1',
        }),
        { status: 200 }
      ),
  });
  const legacyRes = await legacyHandler(
    new Request('https://example.supabase.co/functions/v1/create-contribution', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer valid-user-1',
        'Content-Type': 'application/json',
        'Idempotency-Key': 'idem-legacy-001',
      },
      body: JSON.stringify({ amount_paise: 3000, payment_mode: 'test' }),
    })
  );
  assert.equal(legacyRes.status, 200);
  assert.equal((await legacyRes.json()).order_id, 'order_legacy_1');
});

test('Backend verify-contribution: prevents cross-user access, skips redundant Razorpay fetches on repeat calls, and reconciles concurrent webhook updates', async () => {
  const validSig = signHmac('order_RaceTest001|pay_RaceTest001', TEST_ENV.RAZORPAY_KEY_SECRET);
  let rzpGetCount = 0;

  // Simulate contribution-webhook flipping the row to 'paid' during in-flight verify-contribution
  const dbState = createInMemoryDb({
    initialContributions: [
      {
        id: 'contrib-race-1',
        user_id: 'user-1',
        amount_paise: 10000,
        currency: 'INR',
        razorpay_order_id: 'order_RaceTest001',
        razorpay_payment_id: null,
        payment_mode: 'test',
        status: 'created',
        amount_refunded: 0,
      },
    ],
    onBeforeContributionUpdate: (rows) => {
      // Concurrent webhook commits right before verify-contribution's UPDATE
      const target = rows.find((r) => r.id === 'contrib-race-1');
      if (target && target.status === 'created') {
        target.status = 'paid';
        target.razorpay_payment_id = 'pay_RaceTest001';
      }
    },
  });

  const handler = createVerifyContributionHandler({
    getEnv: (name) => TEST_ENV[name],
    createDbClient: () => dbState.client,
    fetchImpl: async () => {
      rzpGetCount += 1;
      return new Response(
        JSON.stringify({
          id: 'pay_RaceTest001',
          order_id: 'order_RaceTest001',
          amount: 10000,
          currency: 'INR',
          status: 'captured',
          method: 'upi',
          amount_refunded: 0,
        }),
        { status: 200 }
      );
    },
  });

  // 1. Cross-user verification rejected (404)
  const wrongUser = await handler(
    new Request('https://example.supabase.co/functions/v1/verify-contribution', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer valid-user-2',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        razorpay_order_id: 'order_RaceTest001',
        razorpay_payment_id: 'pay_RaceTest001',
        razorpay_signature: validSig,
        payment_mode: 'test',
      }),
    })
  );
  assert.equal(wrongUser.status, 404);

  // 2. Concurrent webhook win still returns 200 verified instead of false 503
  const verifyRes = await handler(
    new Request('https://example.supabase.co/functions/v1/verify-contribution', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer valid-user-1',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        razorpay_order_id: 'order_RaceTest001',
        razorpay_payment_id: 'pay_RaceTest001',
        razorpay_signature: validSig,
        payment_mode: 'test',
      }),
    })
  );
  const verifyBody = await verifyRes.json();
  assert.equal(verifyRes.status, 200);
  assert.equal(verifyBody.verified, true);
  assert.equal(verifyBody.status, 'paid');
  assert.equal(rzpGetCount, 1);

  // 3. Subsequent idempotent verify call short-circuits cleanly without extra Razorpay fetch
  const repeatRes = await handler(
    new Request('https://example.supabase.co/functions/v1/verify-contribution', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer valid-user-1',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        razorpay_order_id: 'order_RaceTest001',
        razorpay_payment_id: 'pay_RaceTest001',
        razorpay_signature: validSig,
        payment_mode: 'test',
      }),
    })
  );
  assert.equal(repeatRes.status, 200);
  assert.equal((await repeatRes.json()).verified, true);
  assert.equal(rzpGetCount, 1);
});

test('Backend contribution-webhook: deduplicates processed event IDs, retries safely after 503, and enforces monotonic partial/full refunds', async () => {
  const dbState = createInMemoryDb({
    initialContributions: [
      {
        id: 'contrib-wh-1',
        user_id: 'user-1',
        amount_paise: 10000,
        currency: 'INR',
        razorpay_order_id: 'order_WhTest001',
        razorpay_payment_id: null,
        payment_mode: 'test',
        status: 'created',
        amount_refunded: 0,
      },
    ],
  });

  let razorpayFetches = 0;
  let mockPaymentState = {
    id: 'pay_WhTest001',
    order_id: 'order_WhTest001',
    amount: 10000,
    currency: 'INR',
    status: 'captured',
    method: 'upi',
    amount_refunded: 0,
  };
  let failRazorpayFetch = true;

  const handler = createContributionWebhookHandler({
    getEnv: (name) => TEST_ENV[name],
    createDbClient: () => dbState.client,
    fetchImpl: async (url) => {
      razorpayFetches += 1;
      if (failRazorpayFetch) {
        return new Response('temporary outage', { status: 503 });
      }
      if (String(url).includes('/refunds/')) {
        return new Response(
          JSON.stringify({
            id: 'rfnd_WhTest001',
            payment_id: 'pay_WhTest001',
            status: 'processed',
          }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify(mockPaymentState), { status: 200 });
    },
  });

  const makeWebhookReq = (eventId, bodyObj) => {
    const raw = JSON.stringify(bodyObj);
    const sig = signHmac(raw, TEST_ENV.RAZORPAY_CONTRIBUTION_WEBHOOK_SECRET);
    return new Request('https://example.supabase.co/functions/v1/contribution-webhook', {
      method: 'POST',
      headers: {
        'x-razorpay-signature': sig,
        'x-razorpay-event-id': eventId,
        'Content-Type': 'application/json',
      },
      body: raw,
    });
  };

  // 1. Transient 503 leaves event_id in 'processing' so retry is NOT skipped
  const capturePayload = {
    event: 'payment.captured',
    payload: { payment: { entity: { id: 'pay_WhTest001' } } },
  };
  const firstAttempt = await handler(makeWebhookReq('evt_capture_1', capturePayload));
  assert.equal(firstAttempt.status, 503);
  assert.equal(dbState.tables.contribution_webhook_events[0].status, 'processing');

  // 2. Retry succeeds, marks event 'processed', and sets contribution 'paid'
  failRazorpayFetch = false;
  const retrySuccess = await handler(makeWebhookReq('evt_capture_1', capturePayload));
  assert.equal(retrySuccess.status, 200);
  assert.equal(dbState.tables.contribution_webhook_events[0].status, 'processed');
  assert.equal(dbState.tables.contributions[0].status, 'paid');

  // 3. Duplicate delivery of evt_capture_1 short-circuits without hitting Razorpay API
  const fetchesBeforeDup = razorpayFetches;
  const dupRes = await handler(makeWebhookReq('evt_capture_1', capturePayload));
  const dupBody = await dupRes.json();
  assert.equal(dupRes.status, 200);
  assert.equal(dupBody.duplicate, true);
  assert.equal(razorpayFetches, fetchesBeforeDup);

  // 4. Partial refund transitions to 'partially_refunded'
  mockPaymentState = { ...mockPaymentState, amount_refunded: 4000 };
  const partialRes = await handler(
    makeWebhookReq('evt_refund_partial', {
      event: 'refund.processed',
      payload: { refund: { entity: { id: 'rfnd_WhTest001', payment_id: 'pay_WhTest001' } } },
    })
  );
  assert.equal(partialRes.status, 200);
  assert.equal(dbState.tables.contributions[0].status, 'partially_refunded');
  assert.equal(dbState.tables.contributions[0].amount_refunded, 4000);

  // 5. Full refund transitions to 'refunded'
  mockPaymentState = { ...mockPaymentState, status: 'refunded', amount_refunded: 10000 };
  const fullRes = await handler(
    makeWebhookReq('evt_refund_full', {
      event: 'refund.processed',
      payload: { refund: { entity: { id: 'rfnd_WhTest001', payment_id: 'pay_WhTest001' } } },
    })
  );
  assert.equal(fullRes.status, 200);
  assert.equal(dbState.tables.contributions[0].status, 'refunded');
  assert.equal(dbState.tables.contributions[0].amount_refunded, 10000);

  // 6. Older / stale state event cannot downgrade amount_refunded or status
  mockPaymentState = { ...mockPaymentState, status: 'captured', amount_refunded: 0 };
  const staleRes = await handler(makeWebhookReq('evt_stale_capture', capturePayload));
  assert.equal(staleRes.status, 200);
  assert.equal(dbState.tables.contributions[0].status, 'refunded');
  assert.equal(dbState.tables.contributions[0].amount_refunded, 10000);
});

test('Backend contribution-webhook: composite (payment_mode, event_id) prevents Test/Live collision and recovers from markProcessed failure', async () => {
  const dbState = createInMemoryDb({
    initialWebhookEvents: [
      {
        event_id: 'evt_shared_001',
        event_type: 'payment.captured',
        payment_mode: 'live',
        status: 'processed',
        razorpay_order_id: 'order_LiveOther01',
        razorpay_payment_id: 'pay_LiveOther01',
      },
    ],
    initialContributions: [
      {
        id: 'contrib-wh-iso',
        user_id: 'user-1',
        amount_paise: 10000,
        currency: 'INR',
        razorpay_order_id: 'order_WhIso001',
        razorpay_payment_id: null,
        payment_mode: 'test',
        status: 'created',
        amount_refunded: 0,
      },
    ],
    failNextMarkProcessedCount: 1,
  });

  const handler = createContributionWebhookHandler({
    getEnv: (name) => TEST_ENV[name],
    createDbClient: () => dbState.client,
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          id: 'pay_WhIso001',
          order_id: 'order_WhIso001',
          amount: 10000,
          currency: 'INR',
          status: 'captured',
          method: 'upi',
          amount_refunded: 0,
        }),
        { status: 200 }
      ),
  });

  const raw = JSON.stringify({
    event: 'payment.captured',
    payload: { payment: { entity: { id: 'pay_WhIso001' } } },
  });
  const sig = signHmac(raw, TEST_ENV.RAZORPAY_CONTRIBUTION_WEBHOOK_SECRET);
  const makeReq = () =>
    new Request('https://example.supabase.co/functions/v1/contribution-webhook', {
      method: 'POST',
      headers: {
        'x-razorpay-signature': sig,
        'x-razorpay-event-id': 'evt_shared_001',
        'Content-Type': 'application/json',
      },
      body: raw,
    });

  // 1. Live processed evt_shared_001 does NOT suppress Test evt_shared_001; markProcessed DB failure returns 503 keeping status='processing'
  const firstTry = await handler(makeReq());
  assert.equal(firstTry.status, 503);
  const testEventRow = dbState.tables.contribution_webhook_events.find(
    (e) => e.payment_mode === 'test' && e.event_id === 'evt_shared_001'
  );
  const liveEventRow = dbState.tables.contribution_webhook_events.find(
    (e) => e.payment_mode === 'live' && e.event_id === 'evt_shared_001'
  );
  assert.ok(testEventRow);
  assert.equal(testEventRow.status, 'processing');
  assert.equal(liveEventRow.status, 'processed');
  assert.equal(liveEventRow.razorpay_order_id, 'order_LiveOther01');

  // 2. Retry succeeds cleanly, promotes Test evt_shared_001 to 'processed', leaves Live row intact, and filters by payment_mode & event_id
  const retry = await handler(makeReq());
  assert.equal(retry.status, 200);
  assert.equal(testEventRow.status, 'processed');
  assert.equal(liveEventRow.razorpay_order_id, 'order_LiveOther01');
  assert.ok(
    dbState.webhookEventQueries.every(
      (q) =>
        q.filters.some((f) => f.col === 'payment_mode' && f.val === 'test') &&
        q.filters.some((f) => f.col === 'event_id' && f.val === 'evt_shared_001')
    ),
    'Every lookup/update on contribution_webhook_events must scope by both payment_mode and event_id'
  );
});
