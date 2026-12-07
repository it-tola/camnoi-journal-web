"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { usePlatform } from "@/context/PlatformContext";
import { getApiErrorMessage } from "@/lib/axios";
import { subscriptionService } from "@/services/subscriptionService";
import type { Subscription, SubscriptionPlanItem } from "@/services/types";
import { BakongPaymentBox } from "@/components/features/BakongPaymentBox";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";

export default function SubscriptionsPage() {
  const { isAuthenticated, hasActiveSubscription, refreshUser } = useAuth();
  const { subscriptionPlans } = usePlatform();
  const [activeSubscription, setActiveSubscription] = useState<Subscription | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSelectPlan(planId: SubscriptionPlanItem["id"]) {
    setErrorMessage(null);
    setIsCreating(true);
    try {
      const subscription = await subscriptionService.create({ plan: planId });
      setActiveSubscription(subscription);
      if (subscription.status === "active") {
        await refreshUser();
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
        title="1-Year Paper Submission Subscriptions"
        description="Choose a 1-year plan to submit research manuscripts and track peer review."
      />
      <Section tone="surface">
        {hasActiveSubscription && (
          <Card className="mb-8 flex items-center gap-3 p-6">
            <CheckCircle2 className="size-6 text-emerald-600" aria-hidden />
            <div>
              <p className="font-semibold text-ink">Your 1-year submission subscription is active.</p>
              <p className="text-sm text-muted">You can submit research papers immediately.</p>
            </div>
            <div className="ml-auto">
              <Button href="/submit">Submit a paper</Button>
            </div>
          </Card>
        )}

        {errorMessage && (
          <div role="alert" className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-3">
          {subscriptionPlans.map((plan) => (
            <Card key={plan.id} className="flex flex-col justify-between p-6">
              <div>
                <h2 className="text-xl font-semibold text-ink">{plan.label}</h2>
                <p className="mt-2 text-3xl font-bold text-brand">
                  {plan.price_usd === 0 ? "Free" : `$${plan.price_usd.toFixed(2)}`}
                </p>
                <p className="mt-1 text-sm text-muted">Valid for {plan.duration_years} year</p>
              </div>
              <div className="mt-6">
                {isAuthenticated ? (
                  <Button
                    type="button"
                    disabled={isCreating}
                    onClick={() => void handleSelectPlan(plan.id)}
                    className="w-full"
                  >
                    {isCreating ? "Processing..." : `Select ${plan.label}`}
                  </Button>
                ) : (
                  <Button href="/login" variant="outline" className="w-full">
                    Sign in to subscribe
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>

        {activeSubscription?.latest_payment && (
          <Card className="mt-8 p-6">
            <h3 className="text-lg font-semibold">Complete your 1-year subscription payment</h3>
            <BakongPaymentBox payment={activeSubscription.latest_payment} onPaid={refreshUser} />
          </Card>
        )}
      </Section>
    </>
  );
}
