"use client";

import type { ReactNode } from "react";
import { AuthProvider } from "@/context/AuthContext";
import { PlatformProvider } from "@/context/PlatformContext";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <PlatformProvider>{children}</PlatformProvider>
    </AuthProvider>
  );
}
