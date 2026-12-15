import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const websiteRoot = path.resolve(__dirname, '..');

test('Website Config & Security: public env config rejects placeholders and exposes zero backend secrets', async () => {
  const { resolveSupabaseEnvConfig, resolveContributionCheckoutEnabled, resolvePaymentMode } =
    await import('../src/lib/supabase.ts');

  delete process.env.VITE_SUPABASE_URL;
  delete process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  delete process.env.VITE_SUPABASE_ANON_KEY;
  delete process.env.VITE_ENABLE_CONTRIBUTION_CHECKOUT;
  delete process.env.VITE_PAYMENT_MODE;
  const unconfigured = resolveSupabaseEnvConfig();
  assert.equal(unconfigured.isConfigured, false);
  assert.equal(resolveContributionCheckoutEnabled(), false);
  assert.equal(resolvePaymentMode(), 'test');

  process.env.VITE_PAYMENT_MODE = 'invalid_value';
  assert.equal(resolvePaymentMode(), 'test');
  process.env.VITE_PAYMENT_MODE = 'live';
  assert.equal(resolvePaymentMode(), 'live');
  process.env.VITE_PAYMENT_MODE = 'test';
  assert.equal(resolvePaymentMode(), 'test');
  delete process.env.VITE_PAYMENT_MODE;

  process.env.VITE_ENABLE_CONTRIBUTION_CHECKOUT = 'false';
  assert.equal(resolveContributionCheckoutEnabled(), false);
  process.env.VITE_ENABLE_CONTRIBUTION_CHECKOUT = 'true';
  assert.equal(resolveContributionCheckoutEnabled(), true);
  delete process.env.VITE_ENABLE_CONTRIBUTION_CHECKOUT;

  process.env.VITE_SUPABASE_URL = 'https://lqtymhzrhdmazspvxrwt.supabase.co';
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_test_key';
  const configured = resolveSupabaseEnvConfig();
  assert.equal(configured.isConfigured, true);
  assert.equal(configured.configError, null);

  delete process.env.VITE_SUPABASE_URL;
  delete process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

  const envExample = fs.readFileSync(path.join(websiteRoot, '.env.example'), 'utf8');
  assert.ok(envExample.includes('VITE_SUPABASE_URL=https://lqtymhzrhdmazspvxrwt.supabase.co'));
  assert.ok(envExample.includes('VITE_SUPABASE_PUBLISHABLE_KEY='));
  assert.ok(!envExample.includes('service_role'));
  assert.ok(!envExample.includes('key_secret'));

  const srcFiles = fs.readdirSync(path.join(websiteRoot, 'src'), { recursive: true });
  for (const rel of srcFiles) {
    const full = path.join(websiteRoot, 'src', String(rel));
    if (fs.statSync(full).isDirectory()) continue;
    const text = fs.readFileSync(full, 'utf8');
    assert.ok(!text.includes('service_role'), `${rel} must never reference service_role`);
    assert.ok(!text.includes('rzp_live_'), `${rel} must never embed live Razorpay keys`);
    assert.ok(!text.includes('RAZORPAY_KEY_SECRET'), `${rel} must never embed Razorpay secret`);
  }
});

test('Contribution Validation: whole rupees between ₹10 and ₹10,000 and exact rupees-to-paise conversion', async () => {
  const {
    validateContributionAmount,
    DEFAULT_CONTRIBUTION_AMOUNT_INR,
    PRESET_CONTRIBUTION_AMOUNTS,
  } = await import('../src/services/contributionService.ts');

  assert.equal(DEFAULT_CONTRIBUTION_AMOUNT_INR, 100);
  assert.deepEqual([...PRESET_CONTRIBUTION_AMOUNTS], [30, 60, 100, 250, 500]);

  assert.deepEqual(validateContributionAmount(100), {
    valid: true,
    amountInr: 100,
    amountPaise: 10000,
    error: null,
  });
  assert.deepEqual(validateContributionAmount('10'), {
    valid: true,
    amountInr: 10,
    amountPaise: 1000,
    error: null,
  });
  assert.deepEqual(validateContributionAmount('10000'), {
    valid: true,
    amountInr: 10000,
    amountPaise: 1000000,
    error: null,
  });

  // Invalid bounds, decimals, empty strings, and non-numeric inputs
  assert.equal(validateContributionAmount('').valid, false);
  assert.equal(validateContributionAmount('9').valid, false);
  assert.equal(validateContributionAmount('10001').valid, false);
  assert.equal(validateContributionAmount('99.5').valid, false);
  assert.equal(validateContributionAmount(99.5).valid, false);
  assert.equal(validateContributionAmount('-50').valid, false);
  assert.equal(validateContributionAmount('abc').valid, false);
});

test('Contribution Order Creation: requires auth token, enforces Test Mode, and sends amount_paise to create-contribution', async () => {
  const { createRazorpayContributionOrder } = await import('../src/services/contributionService.ts');

  const unauth = await createRazorpayContributionOrder({
    client: { functions: { invoke: async () => ({ data: null, error: null }) } },
    amountPaise: 10000,
    accessToken: null,
  });
  assert.equal(unauth.ok, false);
  assert.equal(unauth.code, 'AUTH_REQUIRED');

  const liveKeyBlocked = await createRazorpayContributionOrder({
    client: {
      functions: {
        invoke: async () => ({
          data: {
            contribution_id: 'contrib_1',
            order_id: 'order_123',
            amount: 10000,
            currency: 'INR',
            key_id: 'rzp_live_forbidden',
            mode: 'test',
          },
          error: null,
        }),
      },
    },
    amountPaise: 10000,
    accessToken: 'jwt-token',
  });
  assert.equal(liveKeyBlocked.ok, false);
  assert.equal(liveKeyBlocked.code, 'NON_TEST_MODE');

  const liveModeBlocked = await createRazorpayContributionOrder({
    client: {
      functions: {
        invoke: async () => ({
          data: {
            contribution_id: 'contrib_1',
            order_id: 'order_123',
            amount: 10000,
            currency: 'INR',
            key_id: 'rzp_test_12345',
            mode: 'live',
          },
          error: null,
        }),
      },
    },
    amountPaise: 10000,
    accessToken: 'jwt-token',
  });
  assert.equal(liveModeBlocked.ok, false);
  assert.equal(liveModeBlocked.code, 'NON_TEST_MODE');

  let capturedInvoke = null;
  const valid = await createRazorpayContributionOrder({
    client: {
      functions: {
        invoke: async (fnName, opts) => {
          capturedInvoke = { fnName, opts };
          return {
            data: {
              contribution_id: 'contrib_100',
              order_id: 'order_test_100',
              amount: 3000,
              currency: 'INR',
              key_id: 'rzp_test_12345',
              name: 'Veera AI',
              description: 'Support Veera AI',
              mode: 'test',
            },
            error: null,
          };
        },
      },
    },
    amountPaise: 3000,
    accessToken: 'user-access-jwt',
    paymentMode: 'test',
  });

  assert.equal(valid.ok, true);
  assert.equal(capturedInvoke.fnName, 'create-contribution');
  assert.deepEqual(capturedInvoke.opts.body, { amount_paise: 3000, payment_mode: 'test' });
  assert.equal(capturedInvoke.opts.headers.Authorization, 'Bearer user-access-jwt');
  assert.equal(valid.data?.order_id, 'order_test_100');
  assert.equal(valid.data?.amount, 3000);
  assert.equal(valid.data?.currency, 'INR');
  assert.equal(valid.data?.key_id, 'rzp_test_12345');

  const expectedLiveBlockedTestKey = await createRazorpayContributionOrder({
    client: {
      functions: {
        invoke: async () => ({
          data: {
            contribution_id: 'contrib_2',
            order_id: 'order_2',
            amount: 10000,
            currency: 'INR',
            key_id: 'rzp_test_12345',
            mode: 'test',
          },
          error: null,
        }),
      },
    },
    amountPaise: 10000,
    accessToken: 'jwt-token',
    paymentMode: 'live',
  });
  assert.equal(expectedLiveBlockedTestKey.ok, false);
  assert.equal(expectedLiveBlockedTestKey.code, 'MODE_MISMATCH');

  let capturedLiveInvoke = null;
  const expectedLiveValid = await createRazorpayContributionOrder({
    client: {
      functions: {
        invoke: async (fnName, opts) => {
          capturedLiveInvoke = { fnName, opts };
          return {
            data: {
              contribution_id: 'contrib_live_1',
              order_id: 'order_live_1',
              amount: 10000,
              currency: 'INR',
              key_id: 'rzp_live_mock_key',
              mode: 'live',
            },
            error: null,
          };
        },
      },
    },
    amountPaise: 10000,
    accessToken: 'jwt-token',
    paymentMode: 'live',
  });
  assert.equal(expectedLiveValid.ok, true);
  assert.equal(capturedLiveInvoke.fnName, 'create-contribution');
  assert.deepEqual(capturedLiveInvoke.opts.body, { amount_paise: 10000, payment_mode: 'live' });
  assert.equal(expectedLiveValid.data?.mode, 'live');
});

test('Contribution Verification & Pending Reconciliation: verifies signature via Edge Function and requires DB paid state', async () => {
  const {
    CONTRIBUTION_PENDING_CAPTURE_MESSAGE,
    CONTRIBUTION_SUCCESS_MESSAGE,
    checkContributionDbStatus,
    pollContributionConfirmation,
    verifyRazorpayContribution,
  } = await import('../src/services/contributionService.ts');

  const unauthVerify = await verifyRazorpayContribution({
    client: { functions: { invoke: async () => ({ data: null, error: null }) } },
    payload: {
      razorpay_order_id: 'order_1',
      razorpay_payment_id: 'pay_1',
      razorpay_signature: 'sig_1',
    },
    accessToken: null,
  });
  assert.equal(unauthVerify.ok, false);
  assert.equal(unauthVerify.code, 'AUTH_REQUIRED');

  let verifyInvoke = null;
  const verifiedRes = await verifyRazorpayContribution({
    client: {
      functions: {
        invoke: async (fnName, opts) => {
          verifyInvoke = { fnName, opts };
          return { data: { status: 'paid', verified: true }, error: null };
        },
      },
    },
    payload: {
      razorpay_order_id: 'order_test_100',
      razorpay_payment_id: 'pay_test_100',
      razorpay_signature: 'sig_valid',
    },
    accessToken: 'user-jwt',
    paymentMode: 'test',
  });
  assert.equal(verifiedRes.ok, true);
  assert.equal(verifiedRes.verified, true);
  assert.equal(verifyInvoke.fnName, 'verify-contribution');
  assert.deepEqual(verifyInvoke.opts.body, {
    razorpay_order_id: 'order_test_100',
    razorpay_payment_id: 'pay_test_100',
    razorpay_signature: 'sig_valid',
    payment_mode: 'test',
  });
  assert.equal(verifyInvoke.opts.headers.Authorization, 'Bearer user-jwt');

  let verifyLiveInvoke = null;
  const verifiedLiveRes = await verifyRazorpayContribution({
    client: {
      functions: {
        invoke: async (fnName, opts) => {
          verifyLiveInvoke = { fnName, opts };
          return { data: { status: 'paid', verified: true }, error: null };
        },
      },
    },
    payload: {
      razorpay_order_id: 'order_live_100',
      razorpay_payment_id: 'pay_live_100',
      razorpay_signature: 'sig_live_valid',
    },
    accessToken: 'user-jwt',
    paymentMode: 'live',
  });
  assert.equal(verifiedLiveRes.ok, true);
  assert.deepEqual(verifyLiveInvoke.opts.body, {
    razorpay_order_id: 'order_live_100',
    razorpay_payment_id: 'pay_live_100',
    razorpay_signature: 'sig_live_valid',
    payment_mode: 'live',
  });

  const invalidSig = await verifyRazorpayContribution({
    client: {
      functions: {
        invoke: async () => ({ data: { status: 'failed', verified: false }, error: null }),
      },
    },
    payload: {
      razorpay_order_id: 'order_test_100',
      razorpay_payment_id: 'pay_test_100',
      razorpay_signature: 'sig_bad',
    },
    accessToken: 'user-jwt',
  });
  assert.equal(invalidSig.ok, false);
  assert.equal(invalidSig.verified, false);
  assert.equal(invalidSig.code, 'VERIFICATION_FAILED');

  // Polling resolves paid only when DB confirms paid
  let attempt = 0;
  const paidOutcome = await pollContributionConfirmation({
    checkDb: async () => {
      attempt += 1;
      if (attempt === 1) {
        return {
          found: true,
          paid: false,
          pending: true,
          failed: false,
          status: 'created',
          contribution: null,
          error: null,
        };
      }
      return {
        found: true,
        paid: true,
        pending: false,
        failed: false,
        status: 'paid',
        contribution: null,
        error: null,
      };
    },
    maxAttempts: 4,
    intervalMs: 1,
  });
  assert.equal(paidOutcome.outcome, 'paid');
  assert.equal(paidOutcome.message, CONTRIBUTION_SUCCESS_MESSAGE);
  assert.equal(attempt, 2);

  // Pending capture never falsely claims thank-you success
  const pendingOutcome = await pollContributionConfirmation({
    checkDb: async () => ({
      found: true,
      paid: false,
      pending: true,
      failed: false,
      status: 'created',
      contribution: null,
      error: null,
    }),
    maxAttempts: 2,
    intervalMs: 1,
  });
  assert.equal(pendingOutcome.outcome, 'pending_capture');
  assert.equal(pendingOutcome.message, CONTRIBUTION_PENDING_CAPTURE_MESSAGE);

  // checkContributionDbStatus handles RLS-scoped public.contributions lookup cleanly
  const mockDbClient = {
    from: () => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            maybeSingle: async () => ({
              data: {
                id: 'contrib_100',
                user_id: 'user-1',
                amount_paise: 10000,
                currency: 'INR',
                razorpay_order_id: 'order_100',
                razorpay_payment_id: 'pay_ABC123XYZ789',
                status: 'paid',
                payment_method: 'upi',
                amount_refunded: 0,
                paid_at: '2026-12-11T01:00:00Z',
                created_at: '2026-12-11T00:59:00Z',
                updated_at: '2026-12-11T01:00:00Z',
              },
              error: null,
            }),
          }),
        }),
      }),
    }),
  };
  const dbCheck = await checkContributionDbStatus({
    client: mockDbClient,
    userId: 'user-1',
    contributionId: 'contrib_100',
  });
  assert.equal(dbCheck.paid, true);
  assert.equal(dbCheck.contribution?.amountInr, 100);
});

test('Account Contribution Normalization & Totals: refund-adjusted verified totals exclude pending, failed, and full refunds', async () => {
  const {
    CONTRIBUTION_COLUMNS,
    PROFILE_COLUMNS,
    fetchAccountContributionData,
    normalizeContributionRow,
    summarizeContributions,
  } = await import('../src/services/contributionService.ts');

  assert.equal(PROFILE_COLUMNS, 'id, full_name, created_at');
  assert.equal(
    CONTRIBUTION_COLUMNS,
    'id, user_id, amount_paise, currency, razorpay_order_id, razorpay_payment_id, status, payment_method, payment_mode, amount_refunded, paid_at, created_at, updated_at'
  );

  const paid = normalizeContributionRow({
    id: 'c_1',
    amount_paise: 10000,
    currency: 'INR',
    razorpay_payment_id: 'pay_ABC123XYZ789',
    status: 'paid',
    payment_method: 'upi',
    payment_mode: 'test',
    amount_refunded: 0,
    paid_at: '2026-12-11T02:00:00Z',
    created_at: '2026-12-11T01:59:00Z',
  });
  assert.equal(paid.amountInr, 100);
  assert.equal(paid.netAmountInr, 100);
  assert.equal(paid.paymentMode, 'test');
  assert.equal(paid.maskedPaymentRef, 'pay_••••Z789');

  const partialRefund = normalizeContributionRow({
    id: 'c_2',
    amount_paise: 25000,
    currency: 'INR',
    razorpay_payment_id: 'pay_PARTIAL0001234',
    status: 'partially_refunded',
    payment_method: 'card',
    payment_mode: 'test',
    amount_refunded: 10000,
    paid_at: '2026-12-10T02:00:00Z',
  });
  assert.equal(partialRefund.amountInr, 250);
  assert.equal(partialRefund.amountRefundedInr, 100);
  assert.equal(partialRefund.netAmountInr, 150);

  const livePaid = normalizeContributionRow({
    id: 'c_live_1',
    amount_paise: 50000,
    currency: 'INR',
    razorpay_payment_id: 'pay_LIVE0001234',
    status: 'paid',
    payment_method: 'upi',
    payment_mode: 'live',
    amount_refunded: 0,
    paid_at: '2026-12-11T03:00:00Z',
  });
  assert.equal(livePaid.paymentMode, 'live');

  const fullRefund = normalizeContributionRow({
    id: 'c_3',
    amount_paise: 6000,
    currency: 'INR',
    status: 'refunded',
    payment_mode: 'test',
    amount_refunded: 6000,
  });
  const pending = normalizeContributionRow({
    id: 'c_4',
    amount_paise: 50000,
    currency: 'INR',
    status: 'created',
    payment_mode: 'test',
    amount_refunded: 0,
  });
  const failed = normalizeContributionRow({
    id: 'c_5',
    amount_paise: 3000,
    currency: 'INR',
    status: 'failed',
    payment_mode: 'test',
    amount_refunded: 0,
  });

  const testSummary = summarizeContributions(
    [paid, partialRefund, livePaid, fullRefund, pending, failed],
    'test'
  );
  assert.equal(testSummary.totalVerifiedPaise, 25000);
  assert.equal(testSummary.totalVerifiedInr, 250);
  assert.equal(testSummary.successfulCount, 2);

  const liveSummary = summarizeContributions(
    [paid, partialRefund, livePaid, fullRefund, pending, failed],
    'live'
  );
  assert.equal(liveSummary.totalVerifiedPaise, 50000);
  assert.equal(liveSummary.totalVerifiedInr, 500);
  assert.equal(liveSummary.successfulCount, 1);

  // Mock fetchAccountContributionData against RLS-scoped queries matching actual profiles + payment_mode separation
  const queries = [];
  const defaultRows = [
    {
      id: 'c_1',
      user_id: 'user-123',
      amount_paise: 10000,
      currency: 'INR',
      razorpay_order_id: 'order_1',
      razorpay_payment_id: 'pay_ABC123XYZ789',
      status: 'paid',
      payment_method: 'upi',
      payment_mode: 'test',
      amount_refunded: 0,
      paid_at: '2026-12-11T02:00:00Z',
      created_at: '2026-12-11T01:59:00Z',
      updated_at: '2026-12-11T02:00:00Z',
    },
    {
      id: 'c_2',
      user_id: 'user-123',
      amount_paise: 6000,
      currency: 'INR',
      razorpay_order_id: 'order_2',
      razorpay_payment_id: 'pay_TEST0002',
      status: 'paid',
      payment_method: 'card',
      payment_mode: 'test',
      amount_refunded: 0,
      paid_at: '2026-12-11T02:10:00Z',
      created_at: '2026-12-11T02:09:00Z',
      updated_at: '2026-12-11T02:10:00Z',
    },
    {
      id: 'c_live_99',
      user_id: 'user-123',
      amount_paise: 50000,
      currency: 'INR',
      razorpay_order_id: 'order_live_99',
      razorpay_payment_id: 'pay_LIVE99',
      status: 'paid',
      payment_method: 'upi',
      payment_mode: 'live',
      amount_refunded: 0,
      paid_at: '2026-12-11T03:00:00Z',
      created_at: '2026-12-11T02:59:00Z',
      updated_at: '2026-12-11T03:00:00Z',
    },
  ];
  const createMockClient = ({ fullName = 'Supporter', rows = defaultRows } = {}) => ({
    from: (table) => ({
      select: (cols) => {
        const filters = {};
        const builder = {
          eq: (col, val) => {
            filters[col] = val;
            queries.push({ table, cols, col, val });
            return builder;
          },
          maybeSingle: async () => ({
            data: {
              id: filters.id ?? 'user-123',
              full_name: fullName,
              created_at: '2026-12-01T00:00:00Z',
            },
            error: null,
          }),
          order: async () => ({
            data: rows.filter((r) => !filters.payment_mode || r.payment_mode === filters.payment_mode),
            error: null,
          }),
        };
        return builder;
      },
    }),
  });

  const testAccount = await fetchAccountContributionData(createMockClient(), 'user-123', 'test');
  assert.equal(testAccount.profile?.id, 'user-123');
  assert.equal(testAccount.profile?.fullName, 'Supporter');
  assert.equal(testAccount.profile?.createdAt, '2026-12-01T00:00:00Z');
  assert.equal(testAccount.paymentMode, 'test');
  assert.equal(testAccount.contributions.length, 2);
  assert.equal(testAccount.totalVerifiedInr, 160);
  assert.equal(testAccount.successfulCount, 2);
  assert.equal(testAccount.contributionError, null);
  assert.deepEqual(testAccount.errors, []);
  assert.ok(queries.some((q) => q.table === 'profiles' && q.col === 'id' && q.cols === PROFILE_COLUMNS));
  assert.ok(!queries.some((q) => q.table === 'profiles' && q.cols.includes('email')));
  assert.ok(
    queries.some(
      (q) => q.table === 'contributions' && q.col === 'payment_mode' && q.val === 'test'
    )
  );
  assert.equal(queries.some((q) => q.table === 'subscriptions' || q.table === 'payments'), false);

  // Live mode excludes all existing 'test' records cleanly
  const testOnlyRows = defaultRows.filter((r) => r.payment_mode === 'test');
  const liveAccountWithOnlyTestData = await fetchAccountContributionData(
    createMockClient({ rows: testOnlyRows }),
    'user-123',
    'live'
  );
  assert.equal(liveAccountWithOnlyTestData.paymentMode, 'live');
  assert.equal(liveAccountWithOnlyTestData.contributions.length, 0);
  assert.equal(liveAccountWithOnlyTestData.totalVerifiedInr, 0);
  assert.equal(liveAccountWithOnlyTestData.successfulCount, 0);

  // Nullable full_name handles null cleanly
  const nullNameAccount = await fetchAccountContributionData(
    createMockClient({ fullName: null }),
    'user-null-name',
    'test'
  );
  assert.equal(nullNameAccount.profile?.fullName, null);
  assert.deepEqual(nullNameAccount.errors, []);

  // Source guards: profiles.email absent and Test Mode separation indicators present
  const serviceSrc = fs.readFileSync(
    path.join(websiteRoot, 'src/services/contributionService.ts'),
    'utf8'
  );
  const accountSrc = fs.readFileSync(
    path.join(websiteRoot, 'src/pages/AccountPage.tsx'),
    'utf8'
  );
  assert.ok(!serviceSrc.includes("from('profiles').select('id, email"));
  assert.ok(!accountSrc.includes('profile?.email'));
  assert.ok(accountSrc.includes('user.email'));
  assert.ok(accountSrc.includes('Test Mode'));
  assert.ok(accountSrc.includes('resolvePaymentMode'));
});

test('Migration Verification: removed subscription dependencies, preserved downloads, duplicate submit guard, and clean Auth UI', () => {
  const srcFiles = fs.readdirSync(path.join(websiteRoot, 'src'), { recursive: true });
  for (const rel of srcFiles) {
    const full = path.join(websiteRoot, 'src', String(rel));
    if (fs.statSync(full).isDirectory()) continue;
    const text = fs.readFileSync(full, 'utf8');
    assert.ok(!text.includes('has_premium_access'), `${rel} must not depend on has_premium_access`);
    assert.ok(!text.includes('create-subscription'), `${rel} must not call create-subscription`);
    assert.ok(!text.includes('cancel-subscription'), `${rel} must not call cancel-subscription`);
    assert.ok(!text.includes('Weekly Premium'), `${rel} must not reference Weekly Premium`);
    assert.ok(!text.includes('Monthly Premium'), `${rel} must not reference Monthly Premium`);
    assert.ok(!text.includes('subscription_id'), `${rel} must not use subscription_id`);
  }

  const hookSrc = fs.readFileSync(
    path.join(websiteRoot, 'src/hooks/useContributionCheckout.ts'),
    'utf8'
  );
  assert.ok(hookSrc.includes('busyRef.current'));
  assert.ok(hookSrc.includes('checkoutEnabled'));
  assert.ok(hookSrc.includes('order_id: orderData.order_id'));
  assert.ok(hookSrc.includes('CONTRIBUTION_SUCCESS_MESSAGE'));

  const supportSrc = fs.readFileSync(
    path.join(websiteRoot, 'src/sections/SupportSection.tsx'),
    'utf8'
  );
  assert.ok(supportSrc.includes('Support Veera AI'));
  assert.ok(supportSrc.includes('Contribute to Veera AI'));
  assert.ok(supportSrc.includes('One-time contribution. No subscription. No automatic renewal.'));
  assert.ok(supportSrc.includes('disabled={isCheckoutBusy || !checkoutEnabled'));

  const authSrc = fs.readFileSync(path.join(websiteRoot, 'src/pages/AuthPage.tsx'), 'utf8');
  assert.ok(!authSrc.includes('placeholder='), 'Auth inputs must not contain placeholder attributes');
  assert.ok(authSrc.includes('Show password') && authSrc.includes('Hide password'));

  const siteConfigSrc = fs.readFileSync(path.join(websiteRoot, 'src/config/site.ts'), 'utf8');
  assert.ok(siteConfigSrc.includes("DOWNLOAD_URL: 'https://github.com/Dhanushraagav/Veera-AI-Downloads/raw/refs/heads/main/Veera-AI-3.2.7-x64-setup.exe'"));
  assert.ok(siteConfigSrc.includes("VERSION: '3.2.7'"));
});

test('UI/UX Polish: Inter font, top-right toasts, redesigned Account Dashboard, full-width layout, and SupportDownloadModal', () => {
  const indexHtml = fs.readFileSync(path.join(websiteRoot, 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('family=Inter:wght@'));

  const toastSrc = fs.readFileSync(
    path.join(websiteRoot, 'src/components/ToastContainer.tsx'),
    'utf8'
  );
  assert.ok(toastSrc.includes('top-20 right-4'));
  assert.ok(toastSrc.includes('Dismiss notification'));

  const authSrc = fs.readFileSync(path.join(websiteRoot, 'src/pages/AuthPage.tsx'), 'utf8');
  assert.ok(authSrc.includes('useToast'));
  assert.ok(!authSrc.includes('errorMsg'));
  assert.ok(!authSrc.includes('infoMsg'));
  assert.ok(
    !authSrc.includes('Sign in or create an account to return to Support Veera AI'),
    'AuthPage must not display inline contribution redirect banner'
  );
  assert.ok(authSrc.includes('Please sign in to continue your contribution.'));

  const supportSectionSrc = fs.readFileSync(
    path.join(websiteRoot, 'src/sections/SupportSection.tsx'),
    'utf8'
  );
  assert.ok(supportSectionSrc.includes('useToast'));
  assert.ok(!supportSectionSrc.includes('{statusMessage &&'));
  assert.ok(supportSectionSrc.includes('Preparing your payment...'));
  assert.ok(supportSectionSrc.includes('Checkout cancelled. No payment was made.'));
  assert.ok(supportSectionSrc.includes('Verifying your payment...'));
  assert.ok(!supportSectionSrc.includes('Thank you for supporting Veera AI!'));
  assert.ok(supportSectionSrc.includes('ContributionThankYouModal'));
  assert.ok(supportSectionSrc.includes('Payment failed. Please try again.'));

  const thankYouModalSrc = fs.readFileSync(
    path.join(websiteRoot, 'src/components/ContributionThankYouModal.tsx'),
    'utf8'
  );
  assert.ok(thankYouModalSrc.includes('Thank you from the heart!'));
  assert.ok(thankYouModalSrc.includes('Your support means more than you know.'));
  assert.ok(thankYouModalSrc.includes('Payment successful'));
  assert.ok(thankYouModalSrc.includes('With gratitude, Team Veera AI'));
  assert.ok(thankYouModalSrc.includes('useReducedMotion'));
  assert.ok(!thankYouModalSrc.includes("'Live'"), 'Thank You modal must not render unnecessary Live badge');

  assert.ok(supportSectionSrc.includes('max-w-[880px]'));
  assert.ok(supportSectionSrc.includes('Small amount, big heart!'));
  assert.ok(supportSectionSrc.includes('Someone give this legend a crown!'));

  const downloadModalSrc = fs.readFileSync(
    path.join(websiteRoot, 'src/components/SupportDownloadModal.tsx'),
    'utf8'
  );
  assert.ok(downloadModalSrc.includes('max-w-[580px]'));
  assert.ok(downloadModalSrc.includes('sm:whitespace-nowrap'));

  const spotlightSrc = fs.readFileSync(
    path.join(websiteRoot, 'src/components/SpotlightCard.tsx'),
    'utf8'
  );
  assert.ok(spotlightSrc.includes('gap-6'));
  assert.ok(spotlightSrc.includes('contentClassName'));

  const accountSrc = fs.readFileSync(path.join(websiteRoot, 'src/pages/AccountPage.tsx'), 'utf8');
  assert.ok(accountSrc.includes('My Account'));
  assert.ok(accountSrc.includes('Your Contributions'));
  assert.ok(accountSrc.includes('Total Contributed'));
  assert.ok(accountSrc.includes('Excludes refunded amounts'));
  assert.ok(accountSrc.includes('Free for Everyone'));
  assert.ok(!accountSrc.includes('Authenticated Account'));
  assert.ok(!accountSrc.includes('Verified Supporter Summary'));
  assert.ok(accountSrc.includes('Logged out successfully.'));
  assert.ok(accountSrc.includes('md:hidden'));

  const modalSrc = fs.readFileSync(
    path.join(websiteRoot, 'src/components/SupportDownloadModal.tsx'),
    'utf8'
  );
  assert.ok(modalSrc.includes('Enjoying Veera AI?'));
  assert.ok(modalSrc.includes('Support Veera AI'));
  assert.ok(modalSrc.includes('Donate Later &amp; Download'));
  assert.ok(modalSrc.includes('Contributions are completely optional. All features remain free.'));

  for (const relPath of [
    'src/components/Navbar.tsx',
    'src/sections/Hero.tsx',
    'src/sections/FinalDownloadSection.tsx',
    'src/pages/DownloadPage.tsx',
    'src/sections/Footer.tsx',
  ]) {
    const fileSrc = fs.readFileSync(path.join(websiteRoot, relPath), 'utf8');
    assert.ok(fileSrc.includes('openDownloadModal'), `${relPath} must wire openDownloadModal`);
    assert.ok(fileSrc.includes('SITE_CONFIG.DOWNLOAD_URL'), `${relPath} must preserve DOWNLOAD_URL`);
  }

  const authContextSrc = fs.readFileSync(
    path.join(websiteRoot, 'src/context/AuthContext.tsx'),
    'utf8'
  );
  assert.ok(authContextSrc.includes('signInWithGoogle'));
  assert.ok(authContextSrc.includes("provider: 'google'"));
  assert.ok(authContextSrc.includes("scopes: 'openid email profile'"));
  assert.ok(authContextSrc.includes('veera_pending_contribution_inr'));
  assert.ok(authSrc.includes('Continue with Google'));

  const guestModalSrc = fs.readFileSync(
    path.join(websiteRoot, 'src/components/GuestCheckoutModal.tsx'),
    'utf8'
  );
  assert.ok(guestModalSrc.includes('Continue as Guest'));
  assert.ok(!guestModalSrc.includes('Continue with Google'));
  assert.ok(guestModalSrc.includes('Sign in with Email'));
  assert.ok(supportSectionSrc.includes('GuestCheckoutModal'));

  const downloadCtxSrc = fs.readFileSync(
    path.join(websiteRoot, 'src/context/DownloadModalContext.tsx'),
    'utf8'
  );
  assert.ok(downloadCtxSrc.includes('savePendingDownloadIntent'));
  assert.ok(downloadCtxSrc.includes('readPendingDownloadIntent'));
  assert.ok(downloadCtxSrc.includes('clearPendingDownloadIntent'));
  assert.ok(downloadCtxSrc.includes('PENDING_DOWNLOAD_TTL_MS'));
  assert.ok(thankYouModalSrc.includes('Your download is starting automatically.'));
  assert.ok(thankYouModalSrc.includes('Download Again'));
  assert.ok(supportSectionSrc.includes('autoDownloadTriggeredRef'));
});
