/**
 * @file DripZip OpenFunnel Controller — manages the Pre-Launch page,
 * branching Launch List flow, Smart Reservation Quiz Funnel, and live Stripe
 * Payment Link checkout handoff.
 */

import { el, clear, uid, prefersReducedMotion, isNavigableUrl, hasPreviewFlag } from "./dom.js";
import { resolveNext } from "./branching.js";
import { renderStep } from "./render/index.js";
import { applyTheme, loadThemeFont } from "./theme.js";
import { installPixels, firePixel } from "./analytics.js";
import { buildConsentBar, consentSignal, marketingAllowed } from "./consent.js";
import { submitLead as sendLead, trackEvent } from "./leads.js";
import { loadState, saveState, clearState } from "./persist.js";

export class Controller {
  constructor(container, funnel, options = {}) {
    this.container = container;
    this.funnel = funnel;
    this.options = options;
    this.steps = funnel.steps;
    this.key = funnel.slug || funnel.id || "dripzip";
    this.settings = {
      showProgress: true,
      allowBack: true,
      persist: true,
      enableSwipe: true,
      transition: "slide",
      ...funnel.settings,
    };
    this.reducedMotion = prefersReducedMotion();
    this.isEditor = Boolean(options.isEditor);
    this._timers = [];
    this._destroyed = false;

    this.state = {
      sessionId: uid(),
      index: typeof options.stepIndex === "number" ? Math.max(0, Math.min(options.stepIndex, this.steps.length - 1)) : 0,
      history: [],
      answers: {},
      lead: {},
      startedAt: Date.now(),
    };

    // Resume persisted session if enabled and no explicit initial step override
    if (this.settings.persist && options.resume !== false && typeof options.stepIndex !== "number") {
      const saved = loadState(this.key);
      if (saved && saved.index < this.steps.length) {
        this.state = saved;
      }
    }

    // Apply initial reservation return state (from Stripe after_completion redirect)
    if (options.reservedOffer) {
      this.state.answers.selected_offer = options.reservedOffer;
      this.state.lead.reservedOffer = options.reservedOffer;
      if (options.checkoutSessionId) {
        this.state.lead.stripeSessionId = options.checkoutSessionId;
      }
      const doneIdx = this.steps.findIndex((s) => s.id === "reserved_done");
      if (doneIdx !== -1) {
        this.state.index = doneIdx;
        this.state.history = ["prelaunch"];
      }
    }
  }

  get data() {
    return { lead: this.state.lead, answers: this.state.answers };
  }

  now() {
    return Date.now();
  }

  mount() {
    applyTheme(this.container, this.funnel.theme, {
      allowRemote: marketingAllowed(this.funnel, this.key),
    });
    if (marketingAllowed(this.funnel, this.key)) installPixels(this.funnel.integrations);

    this.container.classList.add("of-root");
    clear(this.container);

    this.progressEl = el("div", { class: "of-progress", role: "presentation" }, [
      el("div", { class: "of-progress-fill" }),
    ]);

    this.backEl = el("button", {
      type: "button",
      class: "of-back",
      "aria-label": "Go back",
      html: "&#8592;",
      onclick: () => this.back(),
    });

    this.brandBtn = el(
      "button",
      {
        type: "button",
        class: "dz-topbar-brand",
        "aria-label": "Return to DripZip Pre-Launch page",
        onclick: () => this.returnHome(),
      },
      [
        el("img", {
          src: "./assets/brand/dripzip-logo.svg",
          alt: "DripZip",
          class: "dz-topbar-logo",
        }),
      ],
    );

    this.statusBadgeEl = el("span", {
      class: "dz-topbar-pill",
      text: "Spring 2027 Early Access",
    });

    this.viewport = el("div", { class: "of-viewport" });

    this.container.append(
      el("div", { class: "of-topbar" }, [
        el("div", { class: "dz-topbar-left" }, [this.backEl, this.brandBtn]),
        this.progressEl,
        this.statusBadgeEl,
      ]),
      this.viewport,
    );

    const consentBar = buildConsentBar(this.funnel, (decision) => {
      if (decision === "granted") this._grantConsent();
    });
    if (consentBar) this.container.appendChild(consentBar);

    this._emit("funnel_start");
    this._render("none");
    this._installSwipe();
    this._installKeyboard();

    this._onUnload = () => {
      if (this._destroyed) return;
      const step = this.steps[this.state.index];
      if (step && step.type !== "success" && step.type !== "prelaunch") {
        this._emit("abandon", { stepId: step.id });
      }
    };
    window.addEventListener("pagehide", this._onUnload);
    return this;
  }

  destroy() {
    this._destroyed = true;
    this._clearTimers();
    if (this._onUnload) window.removeEventListener("pagehide", this._onUnload);
    if (this._onKeyDown) window.removeEventListener("keydown", this._onKeyDown);
  }

  /**
   * Launch a named branch from the pre-launch page (waitlist, single, bundle).
   * @param {"waitlist"|"single"|"bundle"} intent
   * @param {string} targetStepId
   */
  startFlow(intent, targetStepId) {
    this.state.answers.entry_intent = intent;
    if (intent === "single" || intent === "bundle") {
      this.state.answers.selected_offer = intent;
    }
    this._emit("cta_click", { intent, targetStepId });
    this.advance({ next: targetStepId });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /** Return cleanly to the Pre-Launch landing page (Step 0). */
  returnHome() {
    this.state.history = [];
    this.state.index = 0;
    this._persist();
    this._render("fade", "back");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /**
   * Record the current step's answer and advance.
   */
  answer(value, branch = {}) {
    const step = this.steps[this.state.index];
    if (!step) return;
    this.state.answers[step.id] = value;
    this._emit("step_complete", { stepId: step.id, value });
    this.advance({ next: branch.next ?? step.next });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /**
   * Capture waitlist / contact form and advance.
   */
  submitForm(values) {
    const step = this.steps[this.state.index];
    Object.assign(this.state.lead, values);
    if (step) this.state.answers[step.id] = values;

    try {
      const saved = JSON.parse(localStorage.getItem("dripzip:waitlist") || "[]");
      saved.push({
        ts: new Date().toISOString(),
        sessionId: this.state.sessionId,
        lead: { ...this.state.lead },
        answers: { ...this.state.answers },
      });
      localStorage.setItem("dripzip:waitlist", JSON.stringify(saved.slice(-25)));
    } catch {
      // Ignore storage quota errors
    }

    this._emit("lead", { stepId: step?.id, fields: Object.keys(values) });
    this._pixel("lead", { funnelId: this.funnel.id });

    void sendLead(this.state.lead, this.state.answers, {
      endpoint: this.funnel.integrations?.leadEndpoint || this.options.leadEndpoint,
      funnelId: this.funnel.id,
      sessionId: this.state.sessionId,
      meta: {
        stage: "Launch List Joined",
        consent: consentSignal(this.funnel, this.key),
      },
    });

    this.advance({ next: step?.next });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /**
   * Record reservation details, send non-blocking lead payload, and redirect to
   * the live Stripe Payment Link with prefilled email & client_reference_id.
   * @param {"single"|"bundle"} offerKey
   * @param {Record<string, unknown>} customerValues
   */
  startStripeCheckout(offerKey, customerValues = {}) {
    const offers = this.funnel.meta?.offers || {};
    const offer = offers[offerKey];
    if (!offer?.stripeUrl) {
      console.error("[dripzip] Missing Stripe Payment Link for offer:", offerKey);
      return false;
    }

    Object.assign(this.state.lead, customerValues, {
      selectedOffer: offerKey,
      selectedOfferName: offer.name,
      selectedOfferPrice: offer.priceDisplay,
    });
    this.state.answers.selected_offer = offerKey;
    this._persist();

    try {
      const saved = JSON.parse(localStorage.getItem("dripzip:reservations") || "[]");
      saved.push({
        ts: new Date().toISOString(),
        sessionId: this.state.sessionId,
        offerKey,
        lead: { ...this.state.lead },
        answers: { ...this.state.answers },
      });
      localStorage.setItem("dripzip:reservations", JSON.stringify(saved.slice(-25)));
    } catch {
      // Ignore quota errors
    }

    this._emit("checkout_start", { offerKey, price: offer.price });
    this._pixel("lead", { funnelId: this.funnel.id, offerKey, value: offer.price });

    void sendLead(this.state.lead, this.state.answers, {
      endpoint: this.funnel.integrations?.leadEndpoint || this.options.leadEndpoint,
      funnelId: this.funnel.id,
      sessionId: this.state.sessionId,
      meta: {
        stage: `Stripe Checkout Started — ${offer.name} (${offer.priceDisplay})`,
        offerKey,
        checkoutStarted: true,
        consent: consentSignal(this.funnel, this.key),
      },
    });

    const target = new URL(offer.stripeUrl);
    const email = String(customerValues.email || this.state.lead.email || "").trim();
    if (email) {
      target.searchParams.set("prefilled_email", email);
    }
    target.searchParams.set("client_reference_id", `${offerKey}_${this.state.sessionId.slice(0, 12)}`);

    // Brief beat so keepalive lead beacon flushes cleanly before browser navigation
    this.after(180, () => {
      window.location.href = target.toString();
    });
    return true;
  }

  advance(branch = {}) {
    const nextIndex = resolveNext(this.steps, this.state.index, branch.next);
    if (nextIndex === -1) return this._finish();
    this.state.history.push(this.steps[this.state.index].id);
    this.state.index = nextIndex;
    this._persist();
    this._render(this.settings.transition, "forward");
  }

  back() {
    const prevId = this.state.history.pop();
    if (prevId == null) {
      if (this.state.index !== 0) this.returnHome();
      return;
    }
    const idx = this.steps.findIndex((s) => s.id === prevId);
    if (idx === -1) return;
    this.state.index = idx;
    this._persist();
    this._render(this.settings.transition, "back");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  redirect(url) {
    this._pixel("complete", { funnelId: this.funnel.id });
    if (!url) return;
    if (!isNavigableUrl(url)) {
      console.warn("[openfunnel] refusing redirect to non-http(s) target");
      return;
    }
    window.location.href = url;
  }

  after(ms, fn) {
    const id = window.setTimeout(() => {
      if (!this._destroyed) fn();
    }, ms);
    this._timers.push(id);
    return id;
  }

  refresh() {
    this._render("none");
  }

  goToStep(indexOrId) {
    let idx = -1;
    if (typeof indexOrId === "number") idx = indexOrId;
    else if (typeof indexOrId === "string") idx = this.steps.findIndex((s) => s.id === indexOrId);
    if (idx >= 0 && idx < this.steps.length) {
      this.state.index = idx;
      this._persist();
      this.refresh();
    }
  }

  _pixel(name, payload) {
    if (!marketingAllowed(this.funnel, this.key)) return;
    firePixel(name, payload, this.funnel.integrations);
  }

  _grantConsent() {
    installPixels(this.funnel.integrations);
    loadThemeFont(this.funnel.theme);
    const step = this.steps[this.state.index];
    if (step) this._pixel("step_view", { stepId: step.id, stepIndex: this.state.index });
  }

  _finish() {
    if (this.settings.persist) clearState(this.key);
  }

  _render(transition, direction = "forward") {
    this._clearTimers();
    const step = this.steps[this.state.index];
    if (!step) return this._finish();

    const screen = renderStep(step, this);
    const mode = this.reducedMotion ? "none" : transition;

    this.container.dataset.stepType = step.type;
    this.container.dataset.stepId = step.id;
    this.container.dataset.width = step.width === "wide" ? "wide" : "phone";
    this._updateProgress(step);

    const canBack = this.settings.allowBack && step.type !== "prelaunch" && step.type !== "loader";
    if (this.backEl) this.backEl.classList.toggle("is-hidden", !canBack);

    this._emit("step_view", { stepId: step.id });
    this._pixel("step_view", { stepId: step.id, stepIndex: this.state.index });
    if (step.type === "success") {
      this._emit("complete", { stepId: step.id });
    }

    const vp = this.viewport;
    if (mode === "none" || !vp.firstChild) {
      clear(vp);
      vp.appendChild(screen);
      return;
    }

    const outgoing = vp.firstElementChild;
    screen.classList.add(mode === "fade" ? "of-enter-fade" : `of-enter-${direction}`);
    vp.appendChild(screen);
    requestAnimationFrame(() => {
      screen.classList.add("of-enter-active");
      if (outgoing) {
        outgoing.classList.add(mode === "fade" ? "of-leave-fade" : `of-leave-${direction}`);
      }
    });
    this.after(340, () => {
      if (outgoing && outgoing.parentNode === vp) vp.removeChild(outgoing);
      screen.classList.remove("of-enter-active", "of-enter-forward", "of-enter-back", "of-enter-fade");
      const focusTarget = screen.querySelector("h1, .of-cta, .of-option, .of-input");
      focusTarget?.focus?.({ preventScroll: true });
    });
  }

  _updateProgress(step) {
    const byDefault = step.type !== "prelaunch" && step.type !== "landing" && step.type !== "success";
    const show = this.settings.showProgress && (step.progress ?? byDefault) !== false;
    if (this.progressEl) this.progressEl.classList.toggle("is-hidden", !show);
    const fill = this.progressEl?.firstElementChild;
    if (fill) {
      const pct = typeof step.progressPct === "number"
        ? step.progressPct
        : Math.round(((this.state.index + 1) / this.steps.length) * 100);
      fill.style.width = `${Math.min(100, Math.max(8, pct))}%`;
    }
  }

  _emit(type, meta) {
    if (this.options.isPreview || (typeof window !== "undefined" && hasPreviewFlag(window.location.search))) {
      return;
    }
    const consent = consentSignal(this.funnel, this.key);
    const event = {
      type,
      sessionId: this.state.sessionId,
      funnelId: this.funnel.id,
      stepId: this.steps[this.state.index]?.id,
      stepIndex: this.state.index,
      meta: consent ? { ...meta, consent } : meta,
      ts: Date.now(),
    };
    if (this.options.onEvent) this.options.onEvent(event);
    if (this.options.trackEvents !== false) {
      trackEvent(event, { endpoint: this.options.eventEndpoint });
    }
  }

  _persist() {
    if (this.settings.persist) saveState(this.key, this.state);
  }

  _clearTimers() {
    for (const id of this._timers) clearTimeout(id);
    this._timers = [];
  }

  _installSwipe() {
    if (!this.settings.enableSwipe || !this.viewport) return;
    let startX = 0;
    let active = false;
    const vp = this.viewport;
    vp.addEventListener(
      "touchstart",
      (e) => {
        active = e.touches.length === 1;
        startX = e.touches[0]?.clientX ?? 0;
      },
      { passive: true },
    );
    vp.addEventListener(
      "touchend",
      (e) => {
        if (!active) return;
        active = false;
        const dx = (e.changedTouches[0]?.clientX ?? 0) - startX;
        const step = this.steps[this.state.index];
        if (dx > 85 && step?.type !== "prelaunch" && step?.type !== "loader" && this.settings.allowBack) {
          this.back();
        }
      },
      { passive: true },
    );
  }

  _installKeyboard() {
    this._onKeyDown = (e) => {
      if (this._destroyed) return;
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const step = this.steps[this.state.index];
      if (!step) return;

      if (e.key === "ArrowLeft" && step.type !== "prelaunch" && step.type !== "loader") {
        if (this.settings.allowBack) {
          e.preventDefault();
          this.back();
        }
      } else if (step.type === "choice" && /^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        const btn = this.viewport?.querySelector(`.of-option[data-option-idx="${idx}"]`);
        if (btn) {
          e.preventDefault();
          btn.click();
        }
      }
    };
    window.addEventListener("keydown", this._onKeyDown);
  }
}
