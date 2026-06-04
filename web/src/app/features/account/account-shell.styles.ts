/**
 * Shared CSS for /signup, /login, /forgot-password. Inlined as a constant so
 * the three components can re-use the same modern card layout without
 * shipping three almost-identical style blocks.
 */
export const ACCOUNT_SHELL_STYLES = `
  :host { display: block; }
  .acc-page {
    min-height: calc(100vh - 200px);
    display: grid; place-items: center;
    padding: clamp(48px, 7vw, 88px) clamp(20px, 4vw, 48px);
    background:
      radial-gradient(circle at 12% 8%, color-mix(in oklab, var(--primary) 14%, transparent), transparent 55%),
      radial-gradient(circle at 90% 100%, color-mix(in oklab, var(--gold) 12%, transparent), transparent 60%),
      var(--bg);
  }
  .acc-card {
    width: 100%; max-width: 480px;
    background: white; border: 1px solid var(--line);
    border-radius: 22px;
    padding: clamp(32px, 4vw, 48px);
    box-shadow: 0 60px 120px -60px rgba(15, 25, 60, 0.18);
    display: grid; gap: 18px;
  }
  .acc-wide { max-width: 560px; }
  .acc-eyebrow {
    display: inline-flex; align-items: center; gap: 8px;
    font-family: var(--f-mono); font-size: 10.5px; letter-spacing: 0.14em;
    text-transform: uppercase; color: var(--gold-deep);
  }
  .acc-eyebrow::before {
    content: ""; width: 22px; height: 1px; background: currentColor;
  }
  .acc-title {
    font-family: var(--f-display); font-size: clamp(28px, 3.4vw, 38px);
    font-weight: 500; letter-spacing: -0.025em; line-height: 1.05;
    margin: 4px 0 4px; color: var(--ink);
  }
  .acc-title em { font-style: italic; color: var(--gold-deep); font-weight: 400; }
  .acc-lead { color: var(--ink-3); font-size: 14.5px; line-height: 1.6; margin: 0 0 8px; }

  .acc-form { display: grid; gap: 14px; }
  .acc-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  @media (max-width: 520px) { .acc-row { grid-template-columns: 1fr; } }

  .acc-field { display: grid; gap: 6px; }
  .acc-field label {
    font-family: var(--f-mono); font-size: 10.5px;
    letter-spacing: 0.14em; text-transform: uppercase;
    color: var(--ink-3);
  }
  .acc-field input {
    background: var(--bg-2); border: 1px solid var(--line); border-radius: 10px;
    padding: 12px 14px; font: inherit; font-size: 14.5px; color: var(--ink);
    outline: none; transition: border-color 0.12s, box-shadow 0.12s, background 0.12s;
  }
  .acc-field input:focus {
    border-color: var(--primary);
    background: white;
    box-shadow: 0 0 0 4px color-mix(in oklab, var(--primary) 12%, transparent);
  }

  .acc-submit { width: 100%; margin-top: 4px; }

  .acc-foot {
    display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px;
    padding-top: 12px;
    border-top: 1px solid var(--line-2);
    font-size: 13px; color: var(--ink-3);
  }
  .acc-foot a { color: var(--primary); font-weight: 500; text-decoration: none; }
  .acc-foot a:hover { text-decoration: underline; }

  .acc-msg {
    padding: 10px 14px; border-radius: 10px;
    font-size: 13.5px; line-height: 1.55;
  }
  .acc-msg.err { background: color-mix(in oklab, oklch(0.65 0.18 25) 10%, white); color: oklch(0.45 0.18 25); border: 1px solid color-mix(in oklab, oklch(0.65 0.18 25) 22%, white); }
  .acc-msg.ok  { background: color-mix(in oklab, var(--gold) 12%, white); color: var(--gold-deep); border: 1px solid color-mix(in oklab, var(--gold) 30%, white); }

  .acc-admin-link {
    text-align: center; margin-top: 18px;
    font-family: var(--f-mono); font-size: 11px; letter-spacing: 0.12em;
    text-transform: uppercase; color: var(--ink-4);
  }
  .acc-admin-link a { color: var(--ink-3); }
  .acc-admin-link a:hover { color: var(--primary); }
`;
