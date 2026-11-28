import { SignIn } from '@clerk/nextjs';
import Link from 'next/link';

export default function SignInPage() {
  const hasClerk = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-4">
      <div className="mb-6 text-center">
        <Link href="/" className="text-2xl font-bold text-on-surface tracking-tight hover:text-secondary transition-colors">
          ProjectPulse
        </Link>
        <p className="text-sm text-on-surface-variant mt-1">
          Sign in to access your Risk &amp; Portfolio Workspace
        </p>
      </div>
      {hasClerk ? (
        <SignIn />
      ) : (
        <div className="p-6 rounded-xl bg-surface-container border border-surface-container-high text-center max-w-md">
          <p className="text-sm text-on-surface">
            Clerk authentication keys are not configured in this environment.
          </p>
          <Link
            href="/dashboard"
            className="inline-block mt-4 px-4 py-2 rounded-lg bg-secondary text-surface-container-lowest font-semibold text-sm"
          >
            Continue to Dashboard
          </Link>
        </div>
      )}
    </div>
  );
}
