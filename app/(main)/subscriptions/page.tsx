'use client';

import { useEffect, useState } from 'react';
import { Check, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { usePlatform } from '@/context/PlatformContext';
import { getApiErrorMessage } from '@/lib/axios';
import { subscriptionService } from '@/services/subscriptionService';
import type { Subscription, SubscriptionPlanItem } from '@/services/types';
import { BakongPaymentBox } from '@/components/features/BakongPaymentBox';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHero } from '@/components/ui/PageHero';
import { Section } from '@/components/ui/Section';

const PLAN_DETAILS: Record<
  SubscriptionPlanItem['id'],
  { title: string; subtitle: string; features: string[]; highlight?: boolean }
> = {
  basic: {
    title: 'Basic (Free)',
    subtitle: 'For readers exploring published research and conferences.',
    features: [
      'View & download open-access papers',
      'Browse journals and conference schedules',
      'Register for CAMNOI conferences',
    ],
  },
  professional: {
    title: 'Researcher ($1 / Year)',
    subtitle: 'Required plan for individual authors to submit papers.',
    highlight: true,
    features: [
      'Everything in Basic',
      'Submit & publish research papers for 1 year',
      'Track peer-review & editorial status',
    ],
  },
  institutional: {
    title: 'Institutional ($5 / Year)',
    subtitle: 'Best for universities, labs, and research teams.',
    features: [
      'Everything in Researcher',
      'Covers all linked researchers at your institution',
      'Centralized submission & team management',
    ],
  },
};

export default function SubscriptionsPage() {
  const { user, isAuthenticated, hasActiveSubscription, refreshUser } = useAuth();
  const { subscriptionPlans } = usePlatform();
  const [isCreating, setIsCreating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingSubscription, setPendingSubscription] = useState<Subscription | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let active = true;
    void subscriptionService
      .getAll()
      .then((subscriptions) => {
        if (!active) return;
        const pending = subscriptions.find(
          (sub) => sub.status === 'pending' && sub.latest_payment && sub.latest_payment.status !== 'paid',
        );
        setPendingSubscription(pending ?? null);
      })
      .catch(() => {
        // Ignore silent background load errors
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const plansToRender: SubscriptionPlanItem[] =
    subscriptionPlans.length > 0
      ? subscriptionPlans
      : [
          { id: 'basic', label: 'Basic (Reader)', price_usd: 0, duration_years: 1, can_submit_papers: false },
          {
            id: 'professional',
            label: 'Researcher ($1 / Year)',
            price_usd: 1,
            duration_years: 1,
            can_submit_papers: true,
          },
          {
            id: 'institutional',
            label: 'Institutional ($5 / Year)',
            price_usd: 5,
            duration_years: 1,
            can_submit_papers: true,
          },
        ];

  async function handleSelectPlan(planId: SubscriptionPlanItem['id']) {
    setErrorMessage(null);
    setIsCreating(true);
    try {
      const subscription = await subscriptionService.create({ plan: planId });
      if (subscription.status === 'active') {
        setPendingSubscription(null);
        await refreshUser();
      } else {
        setPendingSubscription(subscription);
      }
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <>
      <PageHero
        title="Paper Submission Plans"
        description="Free users can browse papers, download PDFs, and join conferences. Activate the Researcher ($1/yr) or Institutional ($5/yr) plan to submit research papers."
      />
      <Section tone="surface">
        {hasActiveSubscription && (
          <Card className="mb-8 flex flex-wrap items-center gap-3 p-6">
            <CheckCircle2 className="size-6 text-emerald-600" aria-hidden />
            <div>
              <p className="font-semibold text-ink">
                Your {user?.subscription_plan ? `${user.subscription_plan} Plan` : 'Researcher Plan'} is active.
              </p>
              <p className="text-muted">You can submit and publish research papers.</p>
            </div>
            <div className="ml-auto">
              <Button href="/submit">Submit a paper</Button>
            </div>
          </Card>
        )}

        {errorMessage && (
          <div role="alert" className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-red-700">
            {errorMessage}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-3">
          {plansToRender.map((plan) => {
            const meta = PLAN_DETAILS[plan.id];
            const canSubmit = plan.can_submit_papers ?? plan.price_usd > 0;

            return (
              <Card
                key={plan.id}
                className={`flex flex-col justify-between p-6 ${meta.highlight ? 'border-brand ring-1 ring-brand' : ''}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xl font-semibold text-ink">{meta.title}</h2>
                    {meta.highlight && <Badge tone="brand">Recommended</Badge>}
                  </div>
                  <p className="mt-2 text-3xl font-bold text-brand">
                    {plan.price_usd === 0 ? 'Free' : `$${plan.price_usd.toFixed(2)}`}
                  </p>
                  <p className="mt-1 text-muted">
                    {plan.price_usd === 0 ? 'Browse & download only' : `Valid for ${plan.duration_years} year`}
                  </p>
                  <p className="mt-3 text-muted">{meta.subtitle}</p>

                  <ul className="mt-5 space-y-2.5 border-t border-line pt-4">
                    {meta.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-ink">
                        <Check className="mt-1 size-4 shrink-0 text-brand" aria-hidden />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6">
                  {!canSubmit ? (
                    <Button href="/research" variant="outline" className="w-full">
                      Browse papers free
                    </Button>
                  ) : isAuthenticated ? (
                    <Button
                      type="button"
                      disabled={isCreating}
                      onClick={() => void handleSelectPlan(plan.id)}
                      className="w-full"
                    >
                      {isCreating ? 'Creating order...' : `Pay $${plan.price_usd.toFixed(2)} / Year`}
                    </Button>
                  ) : (
                    <Button href="/login" variant="outline" className="w-full">
                      Sign in to subscribe
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>

        {isAuthenticated && pendingSubscription?.latest_payment && (
          <Card className="mt-8 p-6">
            <h3 className="text-lg font-semibold">Complete your subscription payment</h3>
            <BakongPaymentBox payment={pendingSubscription.latest_payment} onSubmitted={() => refreshUser()} />
          </Card>
        )}
      </Section>
    </>
  );
}
