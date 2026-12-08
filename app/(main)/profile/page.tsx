"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Building2, CheckCircle2, Fingerprint, KeyRound, Mail, User as UserIcon } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/lib/axios";
import { authService } from "@/services/authService";
import type { Institution } from "@/services/types";
import { IconInput } from "@/components/auth/IconInput";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";

export default function ProfilePage() {
  const { user, isLoading, isAuthenticated, hasActiveSubscription, updateProfile } = useAuth();
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [selectedInstitutionId, setSelectedInstitutionId] = useState<string>("");

  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void authService
      .getInstitutions()
      .then((list) => {
        if (active) setInstitutions(list);
      })
      .catch(() => {
        // Ignore if offline
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (user?.institution?.id) {
      queueMicrotask(() => {
        setSelectedInstitutionId(String(user.institution?.id ?? ""));
      });
    }
  }, [user?.institution?.id]);

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileMessage(null);
    setProfileError(null);
    setIsSavingProfile(true);

    const formData = new FormData(event.currentTarget);

    try {
      await updateProfile({
        name: String(formData.get("name") ?? ""),
        department: String(formData.get("department") ?? "").trim() || undefined,
        orcid: String(formData.get("orcid") ?? "").trim() || undefined,
        institution_id: selectedInstitutionId ? Number(selectedInstitutionId) : null,
      });
      setProfileMessage("Profile details saved.");
    } catch (err) {
      setProfileError(getApiErrorMessage(err));
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordMessage(null);
    setPasswordError(null);
    setIsSavingPassword(true);

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      await authService.updatePassword({
        current_password: String(formData.get("current_password") ?? ""),
        password: String(formData.get("password") ?? ""),
        password_confirmation: String(formData.get("password_confirmation") ?? ""),
      });
      setPasswordMessage("Password updated successfully.");
      form.reset();
    } catch (err) {
      setPasswordError(getApiErrorMessage(err));
    } finally {
      setIsSavingPassword(false);
    }
  }

  return (
    <>
      <PageHero
        title="Researcher Profile"
        description="Manage your academic identity, institution affiliation, ORCID iD, and account security."
      />
      <Section tone="surface">
        {!isLoading && (!isAuthenticated || !user) ? (
          <Card className="p-8 text-center">
            <h2 className="text-xl font-semibold text-ink">Sign in to manage your profile</h2>
            <p className="mt-2 text-muted">Access your researcher profile, ORCID details, and subscription status.</p>
            <div className="mt-5">
              <Button href="/login">Sign in</Button>
            </div>
          </Card>
        ) : user ? (
          <div className="grid items-start gap-8 lg:grid-cols-[20rem_1fr]">
            {/* Left Account Summary Card */}
            <Card className="space-y-5 p-6">
              <div>
                <p className="text-xl font-semibold text-ink">{user.name}</p>
                <p className="text-muted">{user.email}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge tone="neutral">{user.role}</Badge>
                {hasActiveSubscription ? (
                  <Badge tone="brand">1-Yr Submission Active</Badge>
                ) : (
                  <Badge tone="neutral">Reader Plan (Free)</Badge>
                )}
              </div>

              <div className="space-y-2 border-t border-line pt-4">
                <Button href="/my-submissions" variant="outline" className="w-full">
                  My submissions
                </Button>
                <Button href="/subscriptions" className="w-full">
                  {hasActiveSubscription ? "Manage subscription" : "Upgrade ($1 / year)"}
                </Button>
              </div>
            </Card>

            {/* Right Forms */}
            <div className="space-y-6">
              <Card className="p-6 sm:p-8">
                <h2 className="text-xl font-semibold text-ink">Profile Information</h2>
                <p className="mt-1 text-muted">Keep your name, department, and ORCID iD up to date.</p>

                {profileMessage && (
                  <p className="mt-4 flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-800">
                    <CheckCircle2 className="size-4 shrink-0" aria-hidden />
                    {profileMessage}
                  </p>
                )}
                {profileError && (
                  <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-red-700">
                    {profileError}
                  </div>
                )}

                <form onSubmit={(e) => void handleProfileSubmit(e)} className="mt-5 space-y-4">
                  <IconInput
                    label="Full name"
                    name="name"
                    icon={UserIcon}
                    required
                    defaultValue={user.name}
                  />

                  <IconInput
                    label="Email address"
                    name="email"
                    type="email"
                    icon={Mail}
                    disabled
                    defaultValue={user.email}
                  />

                  <div>
                    <label htmlFor="institution_id" className="mb-1.5 block text-sm font-medium text-ink">
                      Institution / University
                    </label>
                    <select
                      id="institution_id"
                      value={selectedInstitutionId}
                      onChange={(e) => setSelectedInstitutionId(e.target.value)}
                      className="w-full rounded-md border border-line bg-white px-3.5 py-2.5 text-base text-ink focus:border-brand focus:outline-none"
                    >
                      <option value="">Independent researcher</option>
                      {institutions.map((inst) => (
                        <option key={inst.id} value={inst.id}>
                          {inst.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <IconInput
                      label="Department"
                      name="department"
                      icon={Building2}
                      defaultValue={user.department ?? ""}
                      placeholder="Computer Science"
                    />

                    <IconInput
                      label="ORCID iD"
                      name="orcid"
                      icon={Fingerprint}
                      defaultValue={user.orcid ?? ""}
                      placeholder="0000-0000-0000-0000"
                      pattern="\d{4}-\d{4}-\d{4}-\d{3}[\dX]"
                    />
                  </div>

                  <div className="pt-2">
                    <Button type="submit" disabled={isSavingProfile}>
                      {isSavingProfile ? "Saving..." : "Save profile"}
                    </Button>
                  </div>
                </form>
              </Card>

              <Card className="p-6 sm:p-8">
                <h2 className="text-xl font-semibold text-ink">Change Password</h2>
                <p className="mt-1 text-muted">Use a strong password with at least 8 characters.</p>

                {passwordMessage && (
                  <p className="mt-4 flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-800">
                    <CheckCircle2 className="size-4 shrink-0" aria-hidden />
                    {passwordMessage}
                  </p>
                )}
                {passwordError && (
                  <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-red-700">
                    {passwordError}
                  </div>
                )}

                <form onSubmit={(e) => void handlePasswordSubmit(e)} className="mt-5 space-y-4">
                  <IconInput
                    label="Current password"
                    name="current_password"
                    type="password"
                    icon={KeyRound}
                    required
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <IconInput
                      label="New password"
                      name="password"
                      type="password"
                      icon={KeyRound}
                      required
                      minLength={8}
                    />
                    <IconInput
                      label="Confirm new password"
                      name="password_confirmation"
                      type="password"
                      icon={KeyRound}
                      required
                      minLength={8}
                    />
                  </div>

                  <div className="pt-2">
                    <Button type="submit" variant="outline" disabled={isSavingPassword}>
                      {isSavingPassword ? "Updating..." : "Update password"}
                    </Button>
                  </div>
                </form>
              </Card>
            </div>
          </div>
        ) : null}
      </Section>
    </>
  );
}
