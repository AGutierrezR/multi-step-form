import { describe, it, expect, beforeEach } from 'vitest';
import { validateFieldRule, validateStep } from '../src/js/validation.js';

describe('validateFieldRule', () => {
  it('returns valid when field is null/undefined', () => {
    const result = validateFieldRule(null);
    expect(result).toEqual({ valid: true, message: '' });

    const result2 = validateFieldRule(undefined);
    expect(result2).toEqual({ valid: true, message: '' });
  });

  it('returns invalid when field is required and empty', () => {
    const input = { value: '', required: true };
    const result = validateFieldRule(input);
    expect(result).toEqual({ valid: false, message: 'This field is required' });
  });

  it('returns valid when field is not required and empty', () => {
    const input = { value: '', required: false };
    const result = validateFieldRule(input);
    expect(result).toEqual({ valid: true, message: '' });
  });

  it('returns invalid when email type and value is not valid email', () => {
    const input = { value: 'invalid-email', type: 'email', required: true };
    const result = validateFieldRule(input);
    expect(result).toEqual({ valid: false, message: 'Enter a valid email address' });
  });

  it('returns invalid for email missing TLD', () => {
    const input = { value: 'user@', type: 'email', required: true };
    const result = validateFieldRule(input);
    expect(result).toEqual({ valid: false, message: 'Enter a valid email address' });
  });

  it('returns valid when email type and value is valid', () => {
    const input = { value: 'test@example.com', type: 'email', required: true };
    const result = validateFieldRule(input);
    expect(result).toEqual({ valid: true, message: '' });
  });

  it('returns valid when field has a value and is required', () => {
    const input = { value: 'John Doe', required: true };
    const result = validateFieldRule(input);
    expect(result).toEqual({ valid: true, message: '' });
  });
});

describe('validateStep', () => {
  let container;

  beforeEach(() => {
    container = document.createElement('div');
    container.innerHTML = `
      <div data-error-message></div>
      <input required />
    `;
  });

  it('returns true when step is null/undefined', () => {
    expect(validateStep(null)).toBe(true);
    expect(validateStep(undefined)).toBe(true);
  });

  it('returns true when all required fields are valid', () => {
    container.innerHTML = `
      <div data-error-message></div>
      <input required value="John" />
    `;
    const step = container.querySelector('input');
    expect(validateStep(step.parentElement)).toBe(true);
  });

  it('returns false when required field is empty', () => {
    container.innerHTML = `
      <div data-error-message></div>
      <input required />
    `;
    const step = container.querySelector('input');
    expect(validateStep(step.parentElement)).toBe(false);
  });

  it('clears error messages before validating', () => {
    // Setup: create a step with a pre-filled error message and a valid input
    container.innerHTML = `
      <div data-error-message>existing error</div>
      <input required value="valid" />
    `;
    const input = container.querySelector('input');
    const errorEl = container.querySelector('[data-error-message]');
    expect(errorEl.textContent).toBe('existing error');

    validateStep(input.parentElement);

    // Error message should be cleared (field is valid, so no new message is set)
    expect(errorEl.textContent).toBe('');
  });

  it('sets aria-invalid and shows error message for invalid required field', () => {
    container.innerHTML = `
      <div data-error-message></div>
      <input required />
    `;
    const input = container.querySelector('input');
    const errorEl = container.querySelector('[data-error-message]');
    // Initially attribute may not be set, so getAttribute returns null
    expect(input.getAttribute('aria-invalid')).toBeNull();

    validateStep(container.querySelector('input').parentElement);

    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(errorEl.textContent).toBe('This field is required');
  });

  it('returns true when email is valid', () => {
    container.innerHTML = `
      <div data-error-message></div>
      <input type="email" required value="test@example.com" />
    `;
    const input = container.querySelector('input');
    expect(validateStep(container.querySelector('input').parentElement)).toBe(true);
  });

  it('returns false when email is invalid', () => {
    container.innerHTML = `
      <div data-error-message></div>
      <input type="email" required value="not-an-email" />
    `;
    const input = container.querySelector('input');
    expect(validateStep(container.querySelector('input').parentElement)).toBe(false);
  });

  it('sets aria-invalid and shows error message for invalid email', () => {
    container.innerHTML = `
      <div data-error-message></div>
      <input type="email" required value="bad-email" />
    `;
    const input = container.querySelector('input');
    const errorEl = container.querySelector('[data-error-message]');
    // Initially attribute may not be set, so getAttribute returns null
    expect(input.getAttribute('aria-invalid')).toBeNull();

    validateStep(container.querySelector('input').parentElement);

    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(errorEl.textContent).toBe('Enter a valid email address');
  });

  it('skips non-required radio inputs that are empty', () => {
    container.innerHTML = `
      <div data-error-message></div>
      <input type="radio" name="plan" />
    `;
    const input = container.querySelector('input');
    // Radio inputs without required should not cause validation to fail
    expect(validateStep(container.querySelector('input').parentElement)).toBe(true);
  });
});
