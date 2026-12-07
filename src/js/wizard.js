import { validateStep } from './validation';

export function createWizard(root = document) {
  const state = { currentStep: 0 };

  const steps = Array.from(root.querySelectorAll('[data-wizard-panel]'));
  const indicators = Array.from(root.querySelectorAll('[data-wizard-indicator]'));
  const nextBtns = Array.from(root.querySelectorAll('[data-wizard-action="next"]'));
  const prevBtns = Array.from(root.querySelectorAll('[data-wizard-action="prev"]'));

  function render() {
    steps.forEach((stepElement, index) => {
      stepElement.hidden = index !== state.currentStep;
    });

    indicators.forEach((indicator, index) => {
      if (index === state.currentStep) {
        indicator.setAttribute('data-state', 'active');
      } else {
        indicator.removeAttribute('data-state');
      }
    });
  }

  function next() {
    if (state.currentStep >= steps.length - 1) {
      return false;
    }

    const step = steps[state.currentStep];

    if (!validateStep(step)) {
      return false;
    }

    state.currentStep += 1;
    render();
    return true;
  }

  function back() {
    if (state.currentStep <= 0) {
      return false;
    }

    state.currentStep -= 1;
    render();
    return true;
  }

  function getState() {
    return Object.freeze({ currentStep: state.currentStep });
  }

  function init() {
    nextBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        next();
      });
    });

    prevBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        back();
      });
    });

    const form = root.querySelector('[data-wizard-form-root]');

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
    });

    render();
  }

  const api = { init, next, back, getState };

  return api;
}
