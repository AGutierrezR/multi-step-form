import { describe, it, expect, beforeEach } from 'vitest';
import { createWizard } from './wizard.js';
import fs from 'fs';
import path from 'path';

/**
 * Setup: real markup loaded into the global jsdom document.
 *
 * Why this approach:
 *  - We parse index.html with DOMParser and copy its <body> into the global
 *    `document` (provided by vitest's jsdom environment). `createWizard()` then
 *    queries that global document, so no root injection is needed.
 *  - DOMParser does NOT execute scripts or load assets, so it's safe and has no
 *    side effects (unlike `new JSDOM(html, { runScripts })`).
 *  - Trade-off vs buildRoot(): slower and coupled to index.html, but validates
 *    the real selectors/markup. For pure logic, a hand-built root is faster and
 *    more isolated. For selector fidelity, this is the better check.
 *
 * Notes:
 *  - process.cwd() points to the project root under vitest; avoids __dirname (ESM).
 *  - `document.body.innerHTML = ...` resets the document between tests only if
 *    re-run in beforeEach (we re-parse each time here).
 */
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

  it('should starts on step 0', () => {
    const steps = document.querySelectorAll('[data-wizard-panel]');
    expect(steps[0].hidden).toBe(false);
    expect(steps[1].hidden).toBe(true);
    expect(steps[2].hidden).toBe(true);
    expect(steps[3].hidden).toBe(true);
  });

  it.todo('should navigate to next step', () => {});

  it.todo('goes back from step 1', () => {});

  it.todo('does not go back from step 0', () => {});
});

