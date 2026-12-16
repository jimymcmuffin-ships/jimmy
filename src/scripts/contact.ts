import {
  BookingFormInput,
  parseServiceFromQuery,
  submitBookingRequest,
  ValidationErrors,
} from '../utils/booking';

function setFieldError(
  field: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
  errorEl: HTMLElement | null,
  message: string | undefined,
): void {
  if (message) {
    field.setAttribute('aria-invalid', 'true');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.remove('hidden');
    }
  } else {
    field.removeAttribute('aria-invalid');
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('service-request-form') as HTMLFormElement | null;
  if (!form) return;

  const fullNameInput = document.getElementById('full-name') as HTMLInputElement;
  const phoneInput = document.getElementById('phone') as HTMLInputElement;
  const emailInput = document.getElementById('email') as HTMLInputElement;
  const serviceSelect = document.getElementById('service-needed') as HTMLSelectElement;
  const dateInput = document.getElementById('preferred-date') as HTMLInputElement;
  const descriptionInput = document.getElementById('description') as HTMLTextAreaElement;
  const honeypotInput = document.getElementById('company-website') as HTMLInputElement;
  const submitBtn = document.getElementById('submit-request-btn') as HTMLButtonElement;
  const statusBox = document.getElementById('form-status') as HTMLElement;

  const errorMap: Record<keyof ValidationErrors, {
    el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    err: HTMLElement | null;
  }> = {
    fullName: {el: fullNameInput, err: document.getElementById('error-full-name')},
    phone: {el: phoneInput, err: document.getElementById('error-phone')},
    email: {el: emailInput, err: document.getElementById('error-email')},
    service: {el: serviceSelect, err: document.getElementById('error-service-needed')},
    preferredDate: {el: dateInput, err: document.getElementById('error-preferred-date')},
    description: {el: descriptionInput, err: document.getElementById('error-description')},
  };

  // Preselect service from query parameter (e.g. ?service=maintenance-plan)
  const preselected = parseServiceFromQuery(window.location.search);
  if (preselected) {
    serviceSelect.value = preselected;
  }

  // Clear field-level error on user edit
  (Object.keys(errorMap) as Array<keyof ValidationErrors>).forEach((key) => {
    const entry = errorMap[key];
    const clear = () => setFieldError(entry.el, entry.err, undefined);
    entry.el.addEventListener('input', clear);
    entry.el.addEventListener('change', clear);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    statusBox.classList.add('hidden');
    statusBox.textContent = '';

    const payload: BookingFormInput = {
      fullName: fullNameInput.value,
      phone: phoneInput.value,
      email: emailInput.value,
      service: serviceSelect.value,
      preferredDate: dateInput.value,
      description: descriptionInput.value,
      honeypot: honeypotInput ? honeypotInput.value : '',
    };

    const originalLabel = submitBtn.textContent ?? 'Send Service Request';
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending Request...';

    const result = await submitBookingRequest(payload);

    submitBtn.disabled = false;
    submitBtn.textContent = originalLabel;

    (Object.keys(errorMap) as Array<keyof ValidationErrors>).forEach((key) => {
      const entry = errorMap[key];
      setFieldError(entry.el, entry.err, result.errors?.[key]);
    });

    if (result.status === 'validation_error') {
      const firstInvalid = (Object.keys(errorMap) as Array<keyof ValidationErrors>).find(
        (key) => Boolean(result.errors?.[key]),
      );
      if (firstInvalid) {
        errorMap[firstInvalid].el.focus();
      }
      return;
    }

    statusBox.classList.remove('hidden');
    if (result.ok) {
      statusBox.className =
        'mt-6 border border-[#C27650] bg-[#191919] p-5 text-[#F1ECE5]';
      statusBox.innerHTML = `<p class="font-semibold text-[#F1ECE5]">${result.message}</p>`;
      form.reset();
      if (preselected) {
        serviceSelect.value = preselected;
      }
    } else {
      statusBox.className =
        'mt-6 border border-[#C27650] bg-[#343230] p-5 text-[#F1ECE5]';
      statusBox.innerHTML = `<p class="font-semibold text-[#F1ECE5]">${result.message}</p><p class="mt-2 text-sm text-[#D8C8B8]">Or email <a href="mailto:bohannonservice@gmail.com" class="underline text-[#F1ECE5]">bohannonservice@gmail.com</a>.</p>`;
    }
  });
});
