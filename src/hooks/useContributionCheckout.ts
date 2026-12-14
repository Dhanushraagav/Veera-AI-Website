import { useCallback, useEffect, useRef, useState } from 'react';
import {
  resolveContributionCheckoutEnabled,
  resolvePaymentMode,
  supabase,
} from '../lib/supabase';
import { useAuth } from '../context/useAuth';
import {
  CONTRIBUTION_DELAYED_MESSAGE,
  CONTRIBUTION_PENDING_CAPTURE_MESSAGE,
  CONTRIBUTION_SUCCESS_MESSAGE,
  checkContributionDbStatus,
  createRazorpayContributionOrder,
  getOrCreateGuestSessionToken,
  loadRazorpayCheckoutScript,
  pollContributionConfirmation,
  validateContributionAmount,
  verifyRazorpayContribution,
} from '../services/contributionService';
import type { ContributionPhase } from '../types/contribution';

interface UseContributionCheckoutOptions {
  onRequireAuth?: (amountInr: number) => void;
  onConfirmed?: () => void;
}

export const CONTRIBUTION_CHECKOUT_DISABLED_MESSAGE =
  'Voluntary contribution checkout is currently disabled until Test Mode payment verification is completed.';

export function useContributionCheckout(options: UseContributionCheckoutOptions = {}) {
  const { user, isConfigured, configError, setPendingContributionAmount } = useAuth();
  const paymentMode = resolvePaymentMode();
  const checkoutEnabled = resolveContributionCheckoutEnabled();
  const [phase, setPhase] = useState<ContributionPhase>('idle');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [verificationAttempt, setVerificationAttempt] = useState<number>(0);

  const activeOrderRef = useRef<{ contributionId: string; orderId: string } | null>(null);
  const pollAbortRef = useRef<AbortController | null>(null);
  const busyRef = useRef<boolean>(false);
  const onRequireAuthRef = useRef(options.onRequireAuth);
  const onConfirmedRef = useRef(options.onConfirmed);

  useEffect(() => {
    onRequireAuthRef.current = options.onRequireAuth;
    onConfirmedRef.current = options.onConfirmed;
  }, [options.onRequireAuth, options.onConfirmed]);

  useEffect(() => {
    return () => {
      pollAbortRef.current?.abort();
    };
  }, []);

  const pollDatabaseConfirmation = useCallback(
    async (target: { contributionId: string; orderId: string }, userId: string) => {
      pollAbortRef.current?.abort();
      const controller = new AbortController();
      pollAbortRef.current = controller;

      busyRef.current = true;
      setPhase('verifying');
      setStatusMessage('Confirming contribution record in database...');
      setVerificationAttempt(0);

      const pollRes = await pollContributionConfirmation({
        checkDb: () =>
          checkContributionDbStatus({
            client: supabase!,
            userId,
            contributionId: target.contributionId,
            orderId: target.orderId,
            paymentMode,
          }),
        signal: controller.signal,
        maxAttempts: 8,
        intervalMs: 2500,
        onAttempt: (attempt) => setVerificationAttempt(attempt),
      });

      if (controller.signal.aborted) {
        busyRef.current = false;
        return;
      }

      busyRef.current = false;
      if (pollRes.outcome === 'paid') {
        setPendingContributionAmount(null);
        setPhase('confirmed');
        setStatusMessage(CONTRIBUTION_SUCCESS_MESSAGE);
        onConfirmedRef.current?.();
      } else if (pollRes.outcome === 'pending_capture') {
        setPhase('pending_capture');
        setStatusMessage(CONTRIBUTION_PENDING_CAPTURE_MESSAGE);
      } else if (pollRes.outcome === 'failed') {
        setPhase('failed');
        setStatusMessage(pollRes.message);
      } else if (pollRes.outcome === 'error') {
        setPhase('delayed');
        setStatusMessage(pollRes.message || CONTRIBUTION_DELAYED_MESSAGE);
      } else {
        setPhase('delayed');
        setStatusMessage(CONTRIBUTION_DELAYED_MESSAGE);
      }
    },
    [paymentMode, setPendingContributionAmount]
  );

  const manualRefreshStatus = useCallback(async () => {
    if (busyRef.current || !supabase || !user) return;
    const target = activeOrderRef.current;
    if (!target) return;

    busyRef.current = true;
    setPhase('verifying');
    setStatusMessage('Checking confirmed contribution status...');

    const res = await checkContributionDbStatus({
      client: supabase,
      userId: user.id,
      contributionId: target.contributionId,
      orderId: target.orderId,
      paymentMode,
    });

    busyRef.current = false;
    if (res.paid) {
      setPendingContributionAmount(null);
      setPhase('confirmed');
      setStatusMessage(CONTRIBUTION_SUCCESS_MESSAGE);
      onConfirmedRef.current?.();
    } else if (res.failed) {
      setPhase('failed');
      setStatusMessage('Payment was not captured or was marked failed.');
    } else if (res.error) {
      setPhase('delayed');
      setStatusMessage(res.error);
    } else if (res.pending) {
      setPhase('pending_capture');
      setStatusMessage(CONTRIBUTION_PENDING_CAPTURE_MESSAGE);
    } else {
      setPhase('delayed');
      setStatusMessage(CONTRIBUTION_DELAYED_MESSAGE);
    }
  }, [paymentMode, setPendingContributionAmount, user]);

  const startContribution = useCallback(
    async (amountInrInput: number | string, startOptions?: { asGuest?: boolean }) => {
      if (busyRef.current) {
        return;
      }

      if (!checkoutEnabled) {
        setPhase('failed');
        setStatusMessage(CONTRIBUTION_CHECKOUT_DISABLED_MESSAGE);
        return;
      }

      const validation = validateContributionAmount(amountInrInput);
      if (!validation.valid || validation.amountInr === null || validation.amountPaise === null) {
        setPhase('failed');
        setStatusMessage(validation.error ?? 'Invalid contribution amount.');
        return;
      }

      if (!supabase || !isConfigured) {
        setPhase('failed');
        setStatusMessage(
          configError ?? 'Supabase configuration is missing. Unable to initialize contribution.'
        );
        return;
      }

      const { data: sessionData } = await supabase.auth.getSession();
      const activeSession = sessionData.session;
      const isGuestCheckout = Boolean(startOptions?.asGuest && (!user || !activeSession?.access_token));
      const guestSessionToken = isGuestCheckout ? getOrCreateGuestSessionToken() : null;

      if (!isGuestCheckout && (!user || !activeSession?.access_token)) {
        setPendingContributionAmount(validation.amountInr);
        onRequireAuthRef.current?.(validation.amountInr);
        return;
      }

      busyRef.current = true;
      setPhase('creating_order');
      setStatusMessage(
        paymentMode === 'test'
          ? `Creating Razorpay Test Mode order for ₹${validation.amountInr.toLocaleString('en-IN')}...`
          : `Creating Razorpay order for ₹${validation.amountInr.toLocaleString('en-IN')}...`
      );

      // Call create-contribution once; never automatically retry order creation failures.
      const orderRes = await createRazorpayContributionOrder({
        client: supabase,
        amountPaise: validation.amountPaise,
        accessToken: isGuestCheckout ? null : activeSession?.access_token,
        guestSessionToken,
        paymentMode,
      });

      if (!orderRes.ok || !orderRes.data) {
        busyRef.current = false;
        if (orderRes.code === 'AUTH_REQUIRED') {
          setPendingContributionAmount(validation.amountInr);
          onRequireAuthRef.current?.(validation.amountInr);
          return;
        }
        setPhase('failed');
        setStatusMessage(orderRes.error ?? 'Failed to initialize Razorpay order.');
        return;
      }

      const orderData = orderRes.data;
      activeOrderRef.current = {
        contributionId: orderData.contribution_id,
        orderId: orderData.order_id,
      };

      try {
        const RazorpayCtor = await loadRazorpayCheckoutScript();
        setPhase('checkout_open');
        setStatusMessage(
          paymentMode === 'test'
            ? 'Complete your one-time contribution in Razorpay Test Mode.'
            : 'Complete your one-time contribution in Razorpay Checkout.'
        );

        let callbackHandled = false;
        const rzp = new RazorpayCtor({
          key: orderData.key_id,
          amount: orderData.amount,
          currency: orderData.currency,
          order_id: orderData.order_id,
          name: orderData.name ?? 'Veera AI',
          description:
            orderData.description ??
            (paymentMode === 'test'
              ? 'Voluntary Contribution (Test Mode)'
              : 'Voluntary Contribution'),
          prefill: user?.email
            ? {
                email: user.email,
              }
            : undefined,
          theme: {
            color: '#141414',
          },
          modal: {
            escape: true,
            backdropclose: false,
            ondismiss: () => {
              if (!callbackHandled) {
                busyRef.current = false;
                setPhase('cancelled');
                setStatusMessage('Checkout dismissed. No payment was completed.');
              }
            },
          },
          handler: (response) => {
            callbackHandled = true;
            void (async () => {
              setPhase('verifying');
              setStatusMessage('Verifying payment signature with Veera AI server...');

              const { data: latestSession } = await supabase!.auth.getSession();
              const verifyToken = latestSession.session?.access_token;

              if (!isGuestCheckout && !verifyToken) {
                busyRef.current = false;
                setPhase('failed');
                setStatusMessage(
                  'Your session expired after checkout. Sign in and check Account History to verify your contribution.'
                );
                return;
              }

              const verifyRes = await verifyRazorpayContribution({
                client: supabase!,
                payload: {
                  razorpay_order_id: response.razorpay_order_id || orderData.order_id,
                  razorpay_payment_id: response.razorpay_payment_id ?? '',
                  razorpay_signature: response.razorpay_signature ?? '',
                  payment_mode: paymentMode,
                },
                accessToken: isGuestCheckout ? null : verifyToken,
                guestSessionToken,
                paymentMode,
              });

              if (!verifyRes.ok && verifyRes.code !== 'NETWORK_ERROR') {
                busyRef.current = false;
                setPhase('failed');
                setStatusMessage(verifyRes.error ?? 'Server payment verification failed.');
                return;
              }

              if (isGuestCheckout) {
                busyRef.current = false;
                if (verifyRes.ok && verifyRes.verified) {
                  setPendingContributionAmount(null);
                  setPhase('confirmed');
                  setStatusMessage(CONTRIBUTION_SUCCESS_MESSAGE);
                  onConfirmedRef.current?.();
                } else {
                  setPhase('pending_capture');
                  setStatusMessage(CONTRIBUTION_PENDING_CAPTURE_MESSAGE);
                }
                return;
              }

              await pollDatabaseConfirmation(
                { contributionId: orderData.contribution_id, orderId: orderData.order_id },
                user!.id
              );
            })();
          },
        });

        rzp.on('payment.failed', (failure) => {
          callbackHandled = true;
          busyRef.current = false;
          const desc =
            failure?.error?.description ||
            failure?.error?.reason ||
            'Payment failed in Razorpay Checkout.';
          setPhase('failed');
          setStatusMessage(desc);
        });

        rzp.open();
      } catch (err: unknown) {
        busyRef.current = false;
        const msg = err instanceof Error ? err.message : 'Unable to launch Razorpay Checkout.';
        setPhase('failed');
        setStatusMessage(msg);
      }
    },
    [
      checkoutEnabled,
      configError,
      isConfigured,
      paymentMode,
      pollDatabaseConfirmation,
      setPendingContributionAmount,
      user,
    ]
  );

  const isCheckoutBusy =
    phase === 'creating_order' || phase === 'checkout_open' || phase === 'verifying';

  return {
    checkoutEnabled,
    paymentMode,
    phase,
    statusMessage,
    verificationAttempt,
    isCheckoutBusy,
    startContribution,
    manualRefreshStatus,
  };
}
