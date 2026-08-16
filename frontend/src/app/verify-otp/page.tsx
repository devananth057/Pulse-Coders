'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { ShieldCheck, RefreshCw } from 'lucide-react';
import { AuthShell } from '@/components/shared/auth-shell';
import { OtpInput } from '@/components/shared/otp-input';
import { Button } from '@/components/ui/button';
import { useStore } from '@/lib/store';
import { TEST_OTP } from '@/lib/constants';

function VerifyInner() {
  const { state, ready, verifyPending, cancelPending } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const flow = params.get('flow') === 'reset' ? 'reset' : 'register';

  const [code, setCode] = useState('');
  const [error, setError] = useState(false);
  const [seconds, setSeconds] = useState(45);
  // Verifying clears `pending`, which would otherwise trip the guard below and
  // bounce a freshly-verified citizen back to /register instead of their
  // dashboard. This latch marks "we cleared it on purpose".
  const [verified, setVerified] = useState(false);

  // Guard: no pending flow → back to start.
  useEffect(() => {
    if (ready && !state.pending && !verified) {
      router.replace(flow === 'reset' ? '/forgot-password' : '/register');
    }
  }, [ready, state.pending, flow, router, verified]);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setInterval(() => setSeconds((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [seconds]);

  const destination = state.pending
    ? maskContact(state.pending.mobile)
    : 'your registered mobile';

  function handleVerify() {
    if (code !== TEST_OTP) {
      setError(true);
      toast.error('That code is incorrect. Try 123456 for this demo.');
      return;
    }
    setError(false);
    setVerified(true);
    if (flow === 'reset') {
      toast.success('Verified — set a new password');
      router.push('/reset-password');
    } else {
      const user = verifyPending();
      toast.success('Mobile verified. Welcome to CivicPulse!');
      if (user) router.replace('/citizen/dashboard');
      else router.replace('/login');
    }
  }

  function handleResend() {
    setSeconds(45);
    setCode('');
    setError(false);
    toast.info('A new code has been sent (demo code: 123456)');
  }

  return (
    <AuthShell
      title="Verify your mobile"
      subtitle={`We sent a 6-digit code to ${destination}.`}
      backHref={flow === 'reset' ? '/forgot-password' : '/register'}
      backLabel="Back"
    >
      <div className="rounded-2xl border border-primary/15 bg-primary/5 p-3 text-center text-sm text-primary">
        <ShieldCheck className="mr-1.5 inline size-4" />
        Demo passcode: <span className="font-mono font-bold">123456</span>
      </div>

      <div className="mt-6 space-y-5">
        <OtpInput value={code} onChange={setCode} hasError={error} />

        <Button
          onClick={handleVerify}
          size="lg"
          className="h-11 w-full text-sm font-semibold"
          disabled={code.length < 6}
        >
          Verify & continue
        </Button>

        <div className="text-center text-sm text-muted-foreground">
          {seconds > 0 ? (
            <span>
              Resend code in{' '}
              <span className="font-mono font-semibold text-foreground">
                0:{String(seconds).padStart(2, '0')}
              </span>
            </span>
          ) : (
            <button
              onClick={handleResend}
              className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
            >
              <RefreshCw className="size-4" />
              Resend code
            </button>
          )}
        </div>

        <button
          onClick={() => {
            cancelPending();
            router.replace(flow === 'reset' ? '/forgot-password' : '/register');
          }}
          className="mx-auto block text-xs text-muted-foreground hover:text-foreground"
        >
          Use a different {flow === 'reset' ? 'account' : 'number'}
        </button>
      </div>
    </AuthShell>
  );
}

function maskContact(mobile: string): string {
  if (mobile.length < 4) return mobile;
  return `••••••${mobile.slice(-4)}`;
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={null}>
      <VerifyInner />
    </Suspense>
  );
}
