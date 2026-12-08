'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Mail } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getApiErrorMessage } from '@/lib/axios';
import { AuthWrapper } from '@/components/auth/AuthWrapper';
import { IconInput } from '@/components/auth/IconInput';
import { Button } from '@/components/ui/Button';
import remoteWorkIllustration from '@/public/images/remote-work-illustration.png';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);

    try {
      await login({
        email: String(formData.get('email') ?? ''),
        password: String(formData.get('password') ?? ''),
      });
      router.push('/subscriptions');
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthWrapper
      title="Welcome back"
      subtitle="Sign in to manage your 1-year submission subscription and manuscripts."
      illustrationUrl={remoteWorkIllustration}
      illustrationAlt="Researcher signing in to the CAMNOI platform"
      panelTitle="Peer-reviewed publishing, simplified."
      panelDescription="Track your manuscript status, review editorial feedback, and access conference proceedings in one place."
      footerPrompt="Don't have a researcher account?"
      footerLinkLabel="Create an account"
      footerLinkHref="/register"
    >
      {errorMessage && (
        <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <IconInput
          label="Email address"
          name="email"
          type="email"
          icon={Mail}
          required
          placeholder="researcher@university.edu"
          autoComplete="email"
        />

        <IconInput
          label="Password"
          name="password"
          type="password"
          icon={Lock}
          required
          minLength={8}
          placeholder="Enter your password"
          autoComplete="current-password"
        />

        <Button type="submit" disabled={isSubmitting} className="mt-2 w-full">
          {isSubmitting ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>
    </AuthWrapper>
  );
}
