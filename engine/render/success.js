/**
 * @file `success` step — handles both Launch List Confirmation (`waitlist_done`)
 * and Stripe Checkout Return Confirmation (`reserved_done`).
 */

import { el } from "../dom.js";

export function renderSuccess(step, ctrl) {
  const lead = ctrl.state.lead || {};
  const answers = ctrl.state.answers || {};
  const offers = ctrl.funnel.meta?.offers || {};
  const isReserved = step.id === "reserved_done" || Boolean(lead.reservedOffer);
  const reservedKey = lead.reservedOffer || answers.selected_offer || "single";
  const reservedOffer = offers[reservedKey] || offers.single;

  const summaryRows = isReserved
    ? [
        { label: "Reservation Status", value: "Batch #1 Early Access Confirmed" },
        { label: "Reserved Package", value: `${reservedOffer.name} (${reservedOffer.priceDisplay} vs ${reservedOffer.retailDisplay} retail)` },
        { label: "Estimated Delivery", value: "Spring 2027 (Priority Batch #1)" },
        { label: "Launch List Updates", value: "Automatically Enrolled (Production & Testing Milestones)" },
        { label: "Refund Protection", value: "100% Refundable Anytime Prior to Shipment" },
      ]
    : [
        { label: "Launch List Status", value: "Confirmed · Spring 2027 Insider" },
        { label: "Email Registered", value: String(lead.email || "Confirmed") },
        { label: "Top Interest", value: String(answers.waitlist_priority || answers.q_priority || "All DripZip Updates") },
        { label: "What You'll Receive", value: "Engineering logs, lab test results & Spring 2027 launch alert (~2×/mo)" },
        { label: "Target Release Window", value: "Spring 2027" },
      ];

  const summaryCard = el(
    "div",
    { class: "dz-summary-card" },
    summaryRows.map((row) =>
      el("div", { class: "dz-summary-row" }, [
        el("span", { class: "dz-summary-label", text: row.label }),
        el("span", { class: "dz-summary-value", text: row.value }),
      ]),
    ),
  );

  // For Launch List signups, offer an optional, zero-pressure early-access lock-in card
  const upgradePanel = !isReserved
    ? el("div", { class: "dz-upgrade-box" }, [
        el("h3", { text: "Want To Lock In Early Access Savings While Batch #1 Is Open?" }),
        el("p", {
          text: "No pressure — your free Launch List spot is saved. If you'd like to lock in Batch #1 pricing today (100% refundable prior to Spring 2027 shipping), jump straight into our 45-second Fit Quiz:",
        }),
        el("div", { class: "dz-upgrade-actions" }, [
          el("button", {
            type: "button",
            class: "dz-offer-btn dz-offer-btn-dark",
            text: "Reserve Early · $79 (Retail $149) →",
            onclick: () => ctrl.startFlow("single", "q_routine"),
          }),
          el("button", {
            type: "button",
            class: "dz-offer-btn dz-offer-btn-terra",
            text: "Reserve Bundle · $239 (Retail $349) →",
            onclick: () => ctrl.startFlow("bundle", "q_routine"),
          }),
        ]),
      ])
    : el("div", { class: "dz-upgrade-box" }, [
        el("h3", { text: "What Happens Next Before Spring 2027" }),
        el("p", {
          text: "1) Your Stripe confirmation receipt is on its way to your inbox. 2) You'll receive milestone updates as engineering validation, tooling, and pilot runs complete. 3) Before Batch #1 dispatches in Spring 2027, we'll email you to confirm your final shipping address.",
        }),
      ]);

  const homeBtn = el("button", {
    type: "button",
    class: "dz-text-link",
    text: "← Return to DripZip Pre-Launch Page",
    onclick: () => {
      // Clear query string if returning from Stripe redirect
      if (window.location.search.includes("reserved=")) {
        window.history.replaceState({}, "", window.location.pathname);
      }
      ctrl.returnHome();
    },
  });

  return el("div", { class: "of-success dz-success-wrap" }, [
    el("div", { class: "dz-success-mark", "aria-hidden": "true", html: successMark() }),
    summaryCard,
    upgradePanel,
    homeBtn,
  ]);
}

function successMark() {
  return `<svg viewBox="0 0 52 52" width="60" height="60" role="img" aria-label="Confirmed">
    <circle cx="26" cy="26" r="24" fill="rgba(82,197,207,0.16)" stroke="#52C5CF" stroke-width="2.5"/>
    <path fill="none" stroke="#2B1D16" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M16 26.5 l7 7 l14 -15"/>
  </svg>`;
}
