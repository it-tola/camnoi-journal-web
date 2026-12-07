"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { conferenceService } from "@/services/conferenceService";
import { publicationService } from "@/services/publicationService";
import { subscriptionService } from "@/services/subscriptionService";
import type { ConferenceData, Discipline, Journal, SubscriptionPlanItem } from "@/services/types";

interface PlatformContextValue {
  journals: Journal[];
  disciplines: Discipline[];
  subscriptionPlans: SubscriptionPlanItem[];
  conference: ConferenceData | null;
  isLoading: boolean;
  refreshPlatformData: () => Promise<void>;
}

const PlatformContext = createContext<PlatformContextValue | undefined>(undefined);

async function fetchPlatformSnapshot() {
  return Promise.allSettled([
    publicationService.getJournals(),
    publicationService.getDisciplines(),
    subscriptionService.getPlans(),
    conferenceService.get(),
  ]);
}

export function PlatformProvider({ children }: { children: ReactNode }) {
  const [journals, setJournals] = useState<Journal[]>([]);
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [subscriptionPlans, setSubscriptionPlans] = useState<SubscriptionPlanItem[]>([]);
  const [conference, setConference] = useState<ConferenceData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const applyResults = useCallback(
    (results: Awaited<ReturnType<typeof fetchPlatformSnapshot>>) => {
      const [journalsData, disciplinesData, plansData, conferenceData] = results;
      if (journalsData.status === "fulfilled") setJournals(journalsData.value);
      if (disciplinesData.status === "fulfilled") setDisciplines(disciplinesData.value);
      if (plansData.status === "fulfilled") setSubscriptionPlans(plansData.value);
      if (conferenceData.status === "fulfilled") setConference(conferenceData.value);
      setIsLoading(false);
    },
    []
  );

  const refreshPlatformData = useCallback(async () => {
    setIsLoading(true);
    const results = await fetchPlatformSnapshot();
    applyResults(results);
  }, [applyResults]);

  useEffect(() => {
    let active = true;
    void fetchPlatformSnapshot().then((results) => {
      if (!active) return;
      applyResults(results);
    });
    return () => {
      active = false;
    };
  }, [applyResults]);

  return (
    <PlatformContext.Provider
      value={{
        journals,
        disciplines,
        subscriptionPlans,
        conference,
        isLoading,
        refreshPlatformData,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform(): PlatformContextValue {
  const context = useContext(PlatformContext);
  if (!context) {
    throw new Error("usePlatform must be used within a PlatformProvider.");
  }
  return context;
}
