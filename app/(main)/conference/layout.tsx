import { ConferenceNav } from "@/components/layout/ConferenceNav";

export default function ConferenceLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ConferenceNav />
      {children}
    </>
  );
}
