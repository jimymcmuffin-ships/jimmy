import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FORM_CONFIG,
  parseServiceFromQuery,
  submitBookingRequest,
  validateBookingForm,
} from './booking';

test('parseServiceFromQuery maps URL parameters to service options', () => {
  assert.equal(parseServiceFromQuery('?service=maintenance-plan'), 'Maintenance Plan');
  assert.equal(parseServiceFromQuery('?service=repair'), 'Repair');
  assert.equal(parseServiceFromQuery('?service=installation'), 'Installation');
  assert.equal(parseServiceFromQuery('?service=estimate'), 'Estimate');
  assert.equal(parseServiceFromQuery('?service=unknown'), null);
  assert.equal(parseServiceFromQuery(''), null);
});

test('validateBookingForm flags missing required fields and invalid formats', () => {
  const errors = validateBookingForm({
    fullName: ' ',
    phone: '123',
    email: 'not-an-email',
    service: 'Invalid',
    preferredDate: 'bad-date',
    description: '',
    honeypot: '',
  });

  assert.ok(errors.fullName);
  assert.ok(errors.phone);
  assert.ok(errors.email);
  assert.ok(errors.service);
  assert.ok(errors.preferredDate);
});

test('validateBookingForm passes with valid required inputs', () => {
  const errors = validateBookingForm({
    fullName: 'Brian Test',
    phone: '(817) 555-0199',
    email: 'brian@example.com',
    service: 'Maintenance Plan',
    preferredDate: '2026-12-20',
    description: 'Routine AC check',
    honeypot: '',
  });

  assert.deepEqual(errors, {});
});

test('submitBookingRequest returns exact success copy on 200 response', async () => {
  let calledUrl = '';
  const result = await submitBookingRequest(
    {
      fullName: 'Brian Test',
      phone: '8175550199',
      email: 'brian@example.com',
      service: 'Repair',
      preferredDate: '',
      description: '',
      honeypot: '',
    },
    async (url) => {
      calledUrl = url;
      return {ok: true, status: 200};
    },
    'https://formspree.io/f/test123',
  );

  assert.equal(calledUrl, 'https://formspree.io/f/test123');
  assert.equal(result.ok, true);
  assert.equal(result.status, 'success');
  assert.equal(
    result.message,
    'Thanks! We received your request and will call you to confirm.',
  );
});

test('submitBookingRequest returns friendly error with phone number when request fails', async () => {
  const result = await submitBookingRequest(
    {
      fullName: 'Brian Test',
      phone: '8175550199',
      email: 'brian@example.com',
      service: 'Estimate',
      preferredDate: '',
      description: '',
      honeypot: '',
    },
    async () => ({ok: false, status: 404}),
    FORM_CONFIG.endpoint,
  );

  assert.equal(result.ok, false);
  assert.equal(result.status, 'error');
  assert.ok(result.message.includes('(817) 376-7319'));
});

test('submitBookingRequest silently drops honeypot spam without calling fetch', async () => {
  let fetchCalled = false;
  const result = await submitBookingRequest(
    {
      fullName: '',
      phone: '',
      email: '',
      service: 'Repair',
      preferredDate: '',
      description: '',
      honeypot: 'http://spam.example.com',
    },
    async () => {
      fetchCalled = true;
      return {ok: true, status: 200};
    },
  );

  assert.equal(fetchCalled, false);
  assert.equal(result.ok, true);
});
