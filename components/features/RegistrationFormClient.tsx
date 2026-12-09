'use client';

import { registrationSteps } from '@/lib/forms/registration';
import { conferenceService, type ConferenceRegisterPayload } from '@/services/conferenceService';
import { BakongPaymentBox } from '@/components/features/BakongPaymentBox';
import { MultiStepForm } from '@/components/forms/MultiStepForm';

const CATEGORY_MAP: Record<string, ConferenceRegisterPayload['participant_category']> = {
  Student: 'student',
  Academic: 'academic',
  Industry: 'industry',
  'Online participant': 'online_participant',
};

const MODE_MAP: Record<string, ConferenceRegisterPayload['attendance_mode']> = {
  'On-site in Phnom Penh': 'onsite',
  Online: 'online',
};

export function RegistrationFormClient() {
  async function handleRegistration(formData: FormData) {
    const payload: ConferenceRegisterPayload = {
      full_name: String(formData.get('fullName') ?? ''),
      email: String(formData.get('email') ?? ''),
      institution: String(formData.get('institution') ?? ''),
      country: String(formData.get('country') ?? ''),
      participant_category: CATEGORY_MAP[String(formData.get('participantCategory') ?? '')] ?? 'academic',
      attendance_mode: MODE_MAP[String(formData.get('attendanceMode') ?? '')] ?? 'onsite',
      paper_code: String(formData.get('paperId') ?? '').trim() || undefined,
      privacy_consent: Boolean(formData.get('privacyConsent')),
    };

    const registration = await conferenceService.register(payload);

    if (registration.latest_payment) {
      return <BakongPaymentBox payment={registration.latest_payment} />;
    }

    return null;
  }

  return (
    <MultiStepForm
      steps={registrationSteps}
      submitLabel="Complete registration"
      agreementLabel="I confirm that my registration details are correct."
      successTitle="Registration received"
      successMessage="Scan the static ABA KHQR below and upload your payment receipt for verification."
      onSubmitForm={handleRegistration}
    />
  );
}
