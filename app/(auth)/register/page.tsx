'use client';

import { ChangeEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, Fingerprint, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getApiErrorMessage } from '@/lib/axios';
import { AuthWrapper } from '@/components/auth/AuthWrapper';
import { IconInput } from '@/components/auth/IconInput';
import { Button } from '@/components/ui/Button';
import studentGraduationIllustration from '@/public/images/student-graduation.png';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: ChangeEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);

    const payload = {
      name: String(formData.get('name') ?? ''),
      email: String(formData.get('email') ?? ''),
      department: String(formData.get('department') ?? '').trim() || undefined,
      orcid: String(formData.get('orcid') ?? '').trim() || undefined,
      password: String(formData.get('password') ?? ''),
      password_confirmation: String(formData.get('password_confirmation') ?? ''),
    };

    try {
      await register(payload);
      router.push('/subscriptions');
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthWrapper
      title="Create researcher account"
      subtitle="Join CAMNOI to submit manuscripts, collaborate, and register for conferences."
      illustrationUrl={studentGraduationIllustration}
      illustrationAlt="Researcher creating an academic account"
      panelTitle="Share your research with the world."
      panelDescription="Create your researcher profile, activate the Researcher plan, and publish with independent peer review."
      footerPrompt="Already have an account?"
      footerLinkLabel="Sign in"
      footerLinkHref="/login"
    >
      {errorMessage && (
        <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <IconInput
          label="Full name"
          name="name"
          type="text"
          icon={User}
          required
          placeholder="Dr. Ouk Khean"
          autoComplete="name"
        />

        <IconInput
          label="Email address"
          name="email"
          type="email"
          icon={Mail}
          required
          placeholder="researcher@university.edu"
          autoComplete="email"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <IconInput label="Department" name="department" type="text" icon={Building2} placeholder="Computer Science" />

          <IconInput
            label="ORCID iD"
            name="orcid"
            type="text"
            icon={Fingerprint}
            placeholder="0000-0000-0000-0000"
            pattern="\d{4}-\d{4}-\d{4}-\d{3}[\dX]"
            hint="Optional 16-digit identifier"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <IconInput
            label="Password"
            name="password"
            type="password"
            icon={Lock}
            required
            minLength={8}
            placeholder="Min. 8 characters"
            autoComplete="new-password"
          />

          <IconInput
            label="Confirm password"
            name="password_confirmation"
            type="password"
            icon={Lock}
            required
            minLength={8}
            placeholder="Repeat password"
            autoComplete="new-password"
          />
        </div>

        <Button type="submit" disabled={isSubmitting} className="mt-2 w-full">
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </Button>
      </form>
    </AuthWrapper>
  );
}
