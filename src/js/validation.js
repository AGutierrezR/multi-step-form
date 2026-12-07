const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateFieldRule(field) {
  if (!field) {
    return { valid: true, message: '' };
  }

  const value = String(field.value ?? '').trim();

  if (field.required && value === '') {
    return { valid: false, message: 'This field is required' };
  }

  if (field.type === 'email' && value !== '' && !EMAIL_PATTERN.test(value)) {
    return { valid: false, message: 'Enter a valid email address' };
  }

  return { valid: true, message: '' };
}

export function validateStep(step) {
  if (!step) return true;

  let isValid = true;

  step.querySelectorAll('[data-error-message]').forEach((el) => (el.textContent = ''));

  step.querySelectorAll('input[required]:not([type=radio])').forEach((el) => {
    const { valid, message } = validateFieldRule(el);

    el.setAttribute('aria-invalid', !valid);

    if (!valid) {
      isValid = false;
      const errorEl = el.parentElement.querySelector('[data-error-message]');

      if (errorEl) {
        errorEl.textContent = message;
      }
    }
  });

  return isValid;
}
