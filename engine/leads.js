/**
 * @file DripZip Lead + Event Sinks — forwards Launch List signups and
 * Early Access Reservation quiz profiles to FormSubmit AJAX or custom webhook
 * with full UTM attribution and segmentation answers.
 */

import { hasPreviewFlag } from "./dom.js";

function getUtmParams() {
  if (typeof location === "undefined" || !location.search) return {};
  try {
    const params = new URLSearchParams(location.search);
    const utm = {};
    const keys = [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_term",
      "utm_content",
      "gclid",
      "fbclid",
      "ttclid",
      "ref",
    ];
    for (const key of keys) {
      const val = params.get(key);
      if (val) utm[key] = val;
    }
    return utm;
  } catch {
    return {};
  }
}

function formatVal(val) {
  if (Array.isArray(val)) return val.join(", ");
  if (val == null) return "";
  if (typeof val === "object") return JSON.stringify(val);
  return String(val);
}

function buildFormSubmitPayload(lead, answers, ctx, utm) {
  const isCheckout = Boolean(ctx.meta?.checkoutStarted);
  const name = String(lead.name || "DripZip Insider");
  const offerName = String(lead.selectedOfferName || (answers.selected_offer === "bundle" ? "Complete Bundle ($239)" : "Single Bottle ($79)"));

  const subject = isCheckout
    ? `🔥 DripZip Early Access Checkout Started — ${offerName} (${name})`
    : `💧 New DripZip Launch List Member — ${name} (Spring 2027)`;

  const utmSummary = Object.keys(utm).length
    ? Object.entries(utm).map(([k, v]) => `${k}=${v}`).join(" | ")
    : "Direct / Organic";

  const payload = {
    _subject: subject,
    _template: "table",
    _captcha: "false",
    Stage: String(ctx.meta?.stage || (isCheckout ? "Early Access Checkout Started" : "Launch List Joined")),
    "Full Name": String(lead.name || ""),
    "Email Address": String(lead.email || ""),
    "Entry CTA Clicked": formatVal(answers.entry_intent || "prelaunch"),
    "Selected Early Access Option": isCheckout ? offerName : "Launch List (Free Updates)",
    "Daily Routine": formatVal(answers.q_routine),
    "Current Bottle Frustrations": formatVal(answers.q_frustration),
    "Top Priority Feature": formatVal(answers.q_priority || answers.waitlist_priority),
    "Household / Bundle Fit": formatVal(answers.q_setup),
    "Color / Note Preference": String(lead.note || ""),
    "Release Window": "Spring 2027",
    "UTM Attribution": utmSummary,
    "Funnel URL": typeof location !== "undefined" ? location.href : "",
    "Submitted At": new Date().toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }),
  };

  if (lead.email) payload._replyto = String(lead.email);
  return payload;
}

export async function submitLead(lead, answers, ctx = {}) {
  const isPreview = Boolean(
    ctx.meta?.preview ||
    ctx.meta?.isPreview ||
    (typeof window !== "undefined" && hasPreviewFlag(window.location.search)),
  );
  const endpoint = ctx.endpoint || "";
  if (!endpoint) return false;

  const utm = getUtmParams();
  const isFormSubmit = /formsubmit\.co\/ajax\//i.test(endpoint);

  const body = isFormSubmit
    ? buildFormSubmitPayload(lead, answers, ctx, utm)
    : {
        funnelId: ctx.funnelId,
        sessionId: ctx.sessionId,
        lead,
        answers,
        preview: isPreview,
        meta: {
          url: typeof location !== "undefined" ? location.href : undefined,
          referrer: typeof document !== "undefined" ? document.referrer : undefined,
          utm,
          preview: isPreview,
          ...ctx.meta,
        },
        ts: Date.now(),
      };

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
      keepalive: true,
    });
    return res.ok;
  } catch (err) {
    console.warn("[dripzip] submitLead failed (non-fatal):", err);
    return false;
  }
}

export function trackEvent(event, ctx = {}) {
  const endpoint = ctx.endpoint || "";
  if (!endpoint) return;
  const payload = JSON.stringify(event);
  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon(endpoint, blob)) return;
    }
    void fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* non-fatal */
  }
}
