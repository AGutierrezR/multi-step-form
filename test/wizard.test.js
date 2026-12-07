import { describe, it, expect, beforeEach } from 'vitest';
import { createWizard } from '../src/js/wizard.js';
import { fillStep1Fields } from './helpers/index.js';
import fs from 'fs';
import path from 'path';

const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');

describe('wizard', () => {
  /** @type {ReturnType<typeof createWizard>} */
  let wizard;

  beforeEach(() => {
    const parsed = new DOMParser().parseFromString(html, 'text/html');
    document.body.innerHTML = parsed.body.innerHTML;

    wizard = createWizard();
    wizard.init();
  });

  describe('initialization', () => {
    it('initializes at step 0', () => {
      expect(wizard.getState().currentStep).toBe(0);
    });

    it('shows only the first panel initially', () => {
      const steps = Array.from(document.querySelectorAll('[data-wizard-panel]'));
      const visibleSteps = steps.filter((panel) => !panel.hidden);

      expect(visibleSteps).toHaveLength(1);
      expect(visibleSteps[0].dataset.wizardPanel).toBe('1');
    });

    it('marks only the first indicator active initially', () => {
      const indicators = Array.from(document.querySelectorAll('[data-wizard-indicator]'));
      const active = indicators.filter((el) => el.getAttribute('data-state') === 'active');

      expect(active).toHaveLength(1);
      expect(active[0].dataset.wizardIndicator).toBe('1');
    });
  });

  describe('step 1', () => {
    it('does not advance when required fields are empty', () => {
      const result = wizard.next();

      expect(result).toBe(false);
      expect(wizard.getState().currentStep).toBe(0);
    });

    it('advances when all required fields are valid', () => {
      fillStep1Fields();

      const result = wizard.next();

      expect(result).toBe(true);
      expect(wizard.getState().currentStep).toBe(1);
    });

    it('advances when all required fields are valid (custom values)', () => {
      fillStep1Fields({ name: 'Jane Smith', email: 'jane@example.com', phone: '+1 987 654 321' });

      const result = wizard.next();

      expect(result).toBe(true);
      expect(wizard.getState().currentStep).toBe(1);
    });
  });

  describe('navigation', () => {
    beforeEach(() => {
      fillStep1Fields();
    });

    it('advances to next step when not at last', () => {
      const result = wizard.next();

      expect(result).toBe(true);
      expect(wizard.getState().currentStep).toBe(1);
    });

    it('shows only the current panel after advancing', () => {
      wizard.next();

      const steps = Array.from(document.querySelectorAll('[data-wizard-panel]'));
      const visibleSteps = steps.filter((panel) => !panel.hidden);

      expect(visibleSteps).toHaveLength(1);
      expect(visibleSteps[0].dataset.wizardPanel).toBe('2');
    });

    it('updates the active indicator after advancing', () => {
      wizard.next();

      const indicators = Array.from(document.querySelectorAll('[data-wizard-indicator]'));
      const active = indicators.filter((el) => el.getAttribute('data-state') === 'active');

      expect(active).toHaveLength(1);
      expect(active[0].dataset.wizardIndicator).toBe('2');
    });

    it('returns to previous step when current > 0', () => {
      wizard.next();
      const result = wizard.back();

      expect(result).toBe(true);
      expect(wizard.getState().currentStep).toBe(0);
    });

    it('does not go back from step 0', () => {
      const result = wizard.back();

      expect(result).toBe(false);
      expect(wizard.getState().currentStep).toBe(0);
    });

    it('returns false and stays at last step when next is called there', () => {
      for (let i = 0; i < 4; i++) wizard.next();

      expect(wizard.getState().currentStep).toBe(4);
      const result = wizard.next();

      expect(result).toBe(false);
      expect(wizard.getState().currentStep).toBe(4);
    });

    it('is idempotent when next is called repeatedly at the last step', () => {
      for (let i = 0; i < 4; i++) wizard.next();

      wizard.next();
      wizard.next();

      expect(wizard.getState().currentStep).toBe(4);
    });

    it('goes back from the last step to the previous one', () => {
      for (let i = 0; i < 4; i++) wizard.next();

      const result = wizard.back();

      expect(result).toBe(true);
      expect(wizard.getState().currentStep).toBe(3);
    });

    it('advances when the next button is clicked', () => {
      const btn = document.querySelector('[data-wizard-action="next"]');
      btn.click();

      expect(wizard.getState().currentStep).toBe(1);
    });
  });

  describe('button interactions', () => {
    beforeEach(() => {
      fillStep1Fields();
    });

    it('advances when the next button is clicked', () => {
      const btn = document.querySelector('[data-wizard-action="next"]');
      btn.click();

      expect(wizard.getState().currentStep).toBe(1);
    });

    it('goes back when the prev button is clicked', () => {
      wizard.next();
      const btn = document.querySelector('[data-wizard-action="prev"]');
      btn.click();

      expect(wizard.getState().currentStep).toBe(0);
    });
  });

  describe('form submit', () => {
    it('prevents default on form submit', () => {
      const form = document.querySelector('[data-wizard-form-root]');
      const event = new Event('submit', { cancelable: true, bubbles: true });

      form.dispatchEvent(event);

      expect(event.defaultPrevented).toBe(true);
    });
  });

  describe('state integrity', () => {
    it('returns a frozen snapshot from getState', () => {
      const snapshot = wizard.getState();

      expect(Object.isFrozen(snapshot)).toBe(true);

      try {
        snapshot.currentStep = 99;
      } catch {
        // frozen assignment may throw in strict mode
      }

      expect(wizard.getState().currentStep).toBe(0);
    });
  });
});


