// =============================================================================
// OWNER CONFIGURATION: FORM ENDPOINT
// Using FormSubmit.co (no account needed). Submissions are emailed to
// alvialaqsa@gmail.com. IMPORTANT: the very first submission after this
// change will NOT be delivered automatically — FormSubmit sends a one-time
// "Confirm form installation" email to that address first; click the link in
// it to activate delivery, then every submission after that goes through.
// =============================================================================
export const FORM_CONFIG = {
  endpoint: 'https://formsubmit.co/ajax/alvialaqsa@gmail.com',
  companyPhone: '(817) 376-7319',
  companyEmail: 'bohannonservice@gmail.com',
} as const;

export const SERVICE_OPTIONS = [
  'Repair',
  'Installation',
  'Maintenance Plan',
  'Estimate',
] as const;

export type ServiceOption = (typeof SERVICE_OPTIONS)[number];

export interface BookingFormInput {
  fullName: string;
  phone: string;
  email: string;
  service: string;
  preferredDate: string;
  description: string;
  honeypot: string;
}

export type ValidationErrors = Partial<
  Record<'fullName' | 'phone' | 'email' | 'service' | 'preferredDate' | 'description', string>
>;

export interface BookingSubmissionResult {
  ok: boolean;
  status: 'success' | 'validation_error' | 'error';
  message: string;
  errors?: ValidationErrors;
}

const SERVICE_QUERY_MAP: Record<string, ServiceOption> = {
  repair: 'Repair',
  repairs: 'Repair',
  installation: 'Installation',
  installations: 'Installation',
  'maintenance-plan': 'Maintenance Plan',
  maintenance: 'Maintenance Plan',
  plan: 'Maintenance Plan',
  estimate: 'Estimate',
  estimates: 'Estimate',
};

export function parseServiceFromQuery(search: string): ServiceOption | null {
  if (!search) return null;
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  const raw = params.get('service');
  if (!raw) return null;
  const normalized = raw.trim().toLowerCase();
  if (normalized in SERVICE_QUERY_MAP) {
    return SERVICE_QUERY_MAP[normalized];
  }
  const direct = SERVICE_OPTIONS.find((opt) => opt.toLowerCase() === normalized);
  return direct ?? null;
}

export function validateBookingForm(input: BookingFormInput): ValidationErrors {
  const errors: ValidationErrors = {};

  const name = input.fullName.trim();
  if (!name) {
    errors.fullName = 'Please enter your full name.';
  } else if (name.length < 2) {
    errors.fullName = 'Please enter at least 2 characters for your name.';
  }

  const phoneDigits = input.phone.replace(/\D/g, '');
  if (!input.phone.trim()) {
    errors.phone = 'Please enter a phone number so we can call to confirm.';
  } else if (phoneDigits.length < 10) {
    errors.phone = 'Please enter a valid 10-digit phone number.';
  }

  const email = input.email.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!emailRegex.test(email)) {
    errors.email = 'Please enter a valid email address (for example, name@example.com).';
  }

  if (!SERVICE_OPTIONS.includes(input.service as ServiceOption)) {
    errors.service = 'Please select the service you need.';
  }

  if (input.preferredDate.trim()) {
    const dateOk = /^\d{4}-\d{2}-\d{2}$/.test(input.preferredDate.trim());
    if (!dateOk) {
      errors.preferredDate = 'Please select a valid date.';
    }
  }

  if (input.description.trim().length > 1500) {
    errors.description = 'Please keep your description under 1,500 characters.';
  }

  return errors;
}

export type FetchLike = (
  input: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
  },
) => Promise<{ok: boolean; status: number}>;

export async function submitBookingRequest(
  input: BookingFormInput,
  fetchImpl: FetchLike = fetch,
  endpoint: string = FORM_CONFIG.endpoint,
): Promise<BookingSubmissionResult> {
  // Honeypot spam trap: silently succeed without forwarding spam
  if (input.honeypot.trim().length > 0) {
    return {
      ok: true,
      status: 'success',
      message: 'Thanks! We received your request and will call you to confirm.',
    };
  }

  const errors = validateBookingForm(input);
  if (Object.keys(errors).length > 0) {
    return {
      ok: false,
      status: 'validation_error',
      message: 'Please review the highlighted fields below.',
      errors,
    };
  }

  try {
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        name: input.fullName.trim(),
        phone: input.phone.trim(),
        email: input.email.trim(),
        service: input.service,
        preferredDate: input.preferredDate.trim() || 'Flexible',
        description: input.description.trim(),
        _subject: `Service Request: ${input.service} — ${input.fullName.trim()}`,
      }),
    });

    if (!response.ok) {
      return {
        ok: false,
        status: 'error',
        message: `We could not send your request right now. Please call us directly at ${FORM_CONFIG.companyPhone} and we will take care of you.`,
      };
    }

    return {
      ok: true,
      status: 'success',
      message: 'Thanks! We received your request and will call you to confirm.',
    };
  } catch {
    return {
      ok: false,
      status: 'error',
      message: `We could not send your request right now. Please call us directly at ${FORM_CONFIG.companyPhone} and we will take care of you.`,
    };
  }
}
