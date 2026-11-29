/**
 * @file `checkout` step — Smart DripZip Fit Recommendation + Interactive Option
 * Selector ($79 Single vs $239 Complete Bundle) + Lightweight Customer Details
 * + Live Stripe Payment Link Checkout Handoff.
 */

import { el } from "../dom.js";
import { pipe } from "../piping.js";

function recommendOffer(answers) {
  let bundleScore = 0;
  if (answers.entry_intent === "bundle") bundleScore += 2;
  const setup = String(answers.q_setup || "").toLowerCase();
  const priority = String(answers.q_priority || "").toLowerCase();
  const routine = String(answers.q_routine || "").toLowerCase();
  const frustrations = Array.isArray(answers.q_frustration)
    ? answers.q_frustration.join(" ").toLowerCase()
    : String(answers.q_frustration || "").toLowerCase();

  if (/two|partner|household|bundle|thermal|warm|chill|gift/.test(setup)) bundleScore += 3;
  if (/warm|chill|temperature|filter/.test(priority)) bundleScore += 2;
  if (/lukewarm|temperature|taste/.test(frustrations)) bundleScore += 1;
  if (/gift|home/.test(routine)) bundleScore += 1;

  if (/solo|1 bottle/.test(setup) && answers.entry_intent !== "bundle") {
    return {
      recommended: "single",
      reason: "Based on your solo daily-carry routine, the Early Access Single Bottle ($79 vs $149 retail) gives you our core bottle + UV-C cap at 47% off — or upgrade to the Complete Bundle below anytime.",
    };
  }

  if (bundleScore >= 3) {
    return {
      recommended: "bundle",
      reason: "Because you prioritized temperature control, exchangeable filtration, or multi-bottle versatility, the Complete Thermal & Filter Bundle ($239 vs $349 retail) saves you $110 and includes 2 bottles, 2 filters, and both WARM & CHILL pads.",
    };
  }

  return {
    recommended: "single",
    reason: "Your answers point straight to our hero Early Access Single Bottle ($79 vs $149 retail) — lightweight daily ergonomics + UV-C cap care for 47% off Spring 2027 MSRP.",
  };
}

export function renderCheckout(step, ctrl) {
  const answers = ctrl.state.answers || {};
  const lead = ctrl.state.lead || {};
  const offers = ctrl.funnel.meta?.offers || {};
  const { recommended, reason } = recommendOffer(answers);

  let selectedKey = answers.selected_offer || recommended;
  if (selectedKey !== "single" && selectedKey !== "bundle") selectedKey = recommended;

  // Allow quiz recommendation to guide when user picked explicit setup
  if (String(answers.q_setup || "").toLowerCase().includes("complete thermal")) {
    selectedKey = "bundle";
  } else if (String(answers.q_setup || "").toLowerCase().includes("solo")) {
    selectedKey = "single";
  }

  const wrap = el("div", { class: "dz-checkout-wrap" });

  /* Personalized Match Banner */
  const matchBanner = el("div", { class: "dz-match-banner" }, [
    el("span", { class: "dz-match-pill", text: `SMART QUIZ MATCH · ${recommended === "bundle" ? "COMPLETE BUNDLE ($239)" : "EARLY ACCESS SINGLE ($79)"}` }),
    el("p", { class: "dz-match-reason", text: reason }),
    el("div", { class: "dz-match-chips" }, [
      answers.q_routine ? el("span", { class: "dz-chip", text: `Routine: ${answers.q_routine}` }) : null,
      answers.q_priority ? el("span", { class: "dz-chip", text: `Priority: ${answers.q_priority}` }) : null,
    ].filter(Boolean)),
  ]);

  /* Interactive Product Option Selector Cards */
  const cardEls = {};
  const payBtnLabel = el("span", {});
  const summaryTotalEl = el("strong", {});
  const summaryRetailEl = el("s", {});
  const summarySavingsEl = el("span", { class: "dz-save-tag" });

  function updateSelectedUI() {
    const active = offers[selectedKey] || offers.single;
    Object.entries(cardEls).forEach(([key, card]) => {
      const isSel = key === selectedKey;
      card.classList.toggle("is-selected", isSel);
      card.setAttribute("aria-pressed", isSel ? "true" : "false");
    });
    payBtnLabel.textContent = `Pay ${active.priceDisplay} Now & Reserve Spring 2027 Spot →`;
    summaryTotalEl.textContent = active.priceDisplay;
    summaryRetailEl.textContent = active.retailDisplay;
    summarySavingsEl.textContent = `Save ${active.savingsDisplay}`;
  }

  const optionKeys = ["single", "bundle"];
  const optionsGrid = el(
    "div",
    { class: "dz-checkout-options" },
    optionKeys.map((key) => {
      const o = offers[key];
      const isRec = key === recommended;
      const card = el(
        "button",
        {
          type: "button",
          class: `dz-sku-card${key === selectedKey ? " is-selected" : ""}`,
          "aria-pressed": key === selectedKey ? "true" : "false",
          onclick: () => {
            selectedKey = key;
            ctrl.state.answers.selected_offer = key;
            updateSelectedUI();
          },
        },
        [
          el("div", { class: "dz-sku-top" }, [
            el("span", {
              class: `dz-sku-badge${key === "bundle" ? " is-terra" : ""}`,
              text: isRec ? `★ Recommended For You · Save ${o.savingsDisplay}` : `Save ${o.savingsDisplay}`,
            }),
            el("span", { class: "dz-sku-radio", "aria-hidden": "true" }),
          ]),
          el("div", { class: "dz-sku-media" }, [
            el("img", { src: o.image, alt: o.name, loading: "eager" }),
          ]),
          el("div", { class: "dz-sku-info" }, [
            el("h3", { text: o.name }),
            el("div", { class: "dz-sku-prices" }, [
              el("strong", { class: "dz-sku-now", text: o.priceDisplay }),
              el("s", { class: "dz-sku-was", text: o.retailDisplay }),
              el("span", { class: "dz-sku-off", text: o.discountLabel }),
            ]),
            el(
              "ul",
              { class: "dz-sku-items" },
              (o.includes || []).map((line) => el("li", { text: `✓ ${line}` })),
            ),
          ]),
        ],
      );
      cardEls[key] = card;
      return card;
    }),
  );

  /* Customer Details & Live Stripe Checkout Form */
  const nameInput = el("input", {
    id: "dz-ck-name",
    type: "text",
    class: "of-input",
    placeholder: "Your full name",
    autocomplete: "name",
    value: String(lead.name || ""),
    required: true,
  });
  const emailInput = el("input", {
    id: "dz-ck-email",
    type: "email",
    class: "of-input",
    placeholder: "you@example.com (for Stripe receipt & Spring 2027 updates)",
    autocomplete: "email",
    value: String(lead.email || ""),
    required: true,
  });
  const noteInput = el("input", {
    id: "dz-ck-note",
    type: "text",
    class: "of-input",
    placeholder: "Optional: preferred colorway or shipping note",
    value: String(lead.note || ""),
  });
  const errBox = el("div", { class: "dz-ck-error", role: "alert", "aria-live": "polite" });
  const submitBtn = el("button", { type: "submit", class: "of-cta dz-stripe-btn" }, [payBtnLabel]);

  const form = el(
    "form",
    {
      class: "dz-checkout-form",
      novalidate: true,
      onsubmit: (e) => {
        e.preventDefault();
        errBox.textContent = "";
        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const note = noteInput.value.trim();

        if (!name || name.length < 2) {
          errBox.textContent = "Please enter your name so we can attach it to your Batch #1 reservation.";
          nameInput.focus();
          return;
        }
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          errBox.textContent = "Please enter a valid email address for your Stripe receipt & Spring 2027 production updates.";
          emailInput.focus();
          return;
        }

        submitBtn.disabled = true;
        payBtnLabel.textContent = "Redirecting to Secure Stripe Checkout…";
        ctrl.startStripeCheckout(selectedKey, { name, email, note });
      },
    },
    [
      el("div", { class: "dz-ck-summary-bar" }, [
        el("div", {}, [
          el("span", { class: "dz-ck-summary-label", text: "Early Access Reservation Total (Spring 2027 Batch #1)" }),
          el("div", { class: "dz-ck-summary-prices" }, [summaryTotalEl, summaryRetailEl, summarySavingsEl]),
        ]),
        el("span", { class: "dz-stripe-lock", text: "🔒 Powered by Stripe" }),
      ]),
      el("div", { class: "dz-ck-fields" }, [
        el("label", { class: "of-field", for: "dz-ck-name" }, [
          el("span", { class: "of-field-label", text: "Full Name" }),
          nameInput,
        ]),
        el("label", { class: "of-field", for: "dz-ck-email" }, [
          el("span", { class: "of-field-label", text: "Email Address (Receipt + Production Timeline Updates)" }),
          emailInput,
        ]),
        el("label", { class: "of-field dz-field-full", for: "dz-ck-note" }, [
          el("span", { class: "of-field-label", text: "Optional Preference / Color Note" }),
          noteInput,
        ]),
      ]),
      errBox,
      submitBtn,
      el("p", {
        class: "dz-ck-terms",
        text: pipe(
          step.termsNote ||
            "You will complete payment securely on Stripe Checkout (Apple Pay, Google Pay, Link, or Card). Estimated Batch #1 delivery: Spring 2027. 100% refundable anytime prior to shipping.",
          ctrl.data,
        ),
      }),
      el("div", { class: "dz-ck-alt" }, [
        el("button", {
          type: "button",
          class: "dz-text-link",
          text: "Not ready to reserve today? Join the free Spring 2027 Launch List instead →",
          onclick: () => ctrl.advance({ next: "waitlist_form" }),
        }),
      ]),
    ],
  );

  updateSelectedUI();
  wrap.append(matchBanner, optionsGrid, form);
  return wrap;
}
